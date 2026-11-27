// Weekly challenge (Tjedni izazov). Server only.
import { awardWeekWinner } from './badges';
import { CHALLENGE, challengeMode, isoWeek, weekStart, zagrebDate } from './game-rules';
import { createAdminClient } from './supabase/server';
import { CATEGORY_LABELS, recalcFocus } from './team';

export type Challenge = { id: number; week_start: string; question_ids: string[] };

const shuffle = <T>(a: T[]) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

/** Weighted sampling without replacement. */
function pickWeighted<T>(items: T[], weight: (t: T) => number, n: number) {
  const pool = [...items];
  const out: T[] = [];
  while (out.length < n && pool.length) {
    const total = pool.reduce((s, t) => s + weight(t), 0);
    let r = Math.random() * total;
    const i = pool.findIndex((t) => (r -= weight(t)) <= 0);
    out.push(pool.splice(i < 0 ? pool.length - 1 : i, 1)[0]);
  }
  return out;
}

type Row = { id: string; category: string; format: string; origin: string; seen_on: string[]; team_got_wrong: boolean; checked: string | null };

/** ~6 from the latest quiz night (team mistakes first), ~8 generated this week, the rest weighted to weak and frequent categories. */
export async function composeChallenge(now = new Date()): Promise<string[]> {
  const db = createAdminClient();
  const [{ data }, { data: stats }] = await Promise.all([
    db.from('questions').select('id, category, format, origin, seen_on, team_got_wrong, checked:data->verification->>checkedAt').eq('archived', false),
    db.from('category_stats').select('category, answers, correct'),
  ]);
  const rows = ((data ?? []) as Row[]).filter((q) => q.format !== 'list');
  const chosen = new Set<string>();
  const take = (list: Row[], n: number) => list.filter((q) => !chosen.has(q.id)).slice(0, n).forEach((q) => chosen.add(q.id));

  const latest = rows.flatMap((q) => q.seen_on).sort().at(-1);
  take(
    shuffle(rows.filter((q) => q.origin === 'photo' && latest && q.seen_on.includes(latest))).sort((a, b) => Number(b.team_got_wrong) - Number(a.team_got_wrong)),
    CHALLENGE.fromLatestNight,
  );

  const weekAgo = zagrebDate(new Date(now.getTime() - 7 * 86_400_000));
  take(shuffle(rows.filter((q) => q.origin === 'generated' && (q.checked ?? '') >= weekAgo)), CHALLENGE.generated);

  // How often the real quiz asks each category, and how weak the team is in it (unknown counts as 50 %).
  const share = new Map(CATEGORY_LABELS.map((c) => [c, 1]));
  for (const q of rows) if (q.origin === 'photo') share.set(q.category, (share.get(q.category) ?? 1) + 1);
  const totals = new Map<string, { answers: number; correct: number }>();
  for (const s of stats ?? []) {
    const t = totals.get(s.category) ?? { answers: 0, correct: 0 };
    totals.set(s.category, { answers: t.answers + s.answers, correct: t.correct + s.correct });
  }
  const weakness = (cat: string) => {
    const t = totals.get(cat);
    return 1.5 - (t?.answers ? t.correct / t.answers : 0.5);
  };
  pickWeighted(rows.filter((q) => !chosen.has(q.id)), (q) => (share.get(q.category) ?? 1) * weakness(q.category), CHALLENGE.size - chosen.size).forEach((q) =>
    chosen.add(q.id),
  );

  return shuffle([...chosen]);
}

/** The challenge of the current week; creates it (and closes the previous week) if nobody has yet. */
export async function getOrCreateChallenge(now = new Date()): Promise<Challenge> {
  const db = createAdminClient();
  const week = weekStart(now).toISOString();
  const existing = await db.from('weekly_challenges').select('id, week_start, question_ids').eq('week_start', week).maybeSingle();
  if (existing.data) return existing.data as Challenge;

  const ids = await composeChallenge(now);
  const created = await db.from('weekly_challenges').insert({ week_start: week, question_ids: ids }).select('id, week_start, question_ids').single();
  if (created.error) {
    // Someone else created it at the same moment.
    const again = await db.from('weekly_challenges').select('id, week_start, question_ids').eq('week_start', week).single();
    if (again.error) throw again.error;
    return again.data as Challenge;
  }

  // The previous week has closed: crown its winner and recompute the team's focus categories.
  await awardWeekWinner(weekStart(new Date(weekStart(now).getTime() - 1)).toISOString());
  await recalcFocus();
  return created.data as Challenge;
}

/** Current week's challenge without creating it (used to hide its questions from practice). */
export async function currentChallenge(): Promise<Challenge | null> {
  const { data } = await createAdminClient().from('weekly_challenges').select('id, week_start, question_ids').eq('week_start', weekStart(new Date()).toISOString()).maybeSingle();
  return (data as Challenge) ?? null;
}

/** Question ids the user may not practise yet: the current challenge until they finish it. */
export async function lockedForPractice(userId: string) {
  const ch = await currentChallenge();
  if (!ch) return new Set<string>();
  const { data } = await createAdminClient().from('challenge_runs').select('finished_at').eq('user_id', userId).eq('challenge_id', ch.id).maybeSingle();
  return data?.finished_at ? new Set<string>() : new Set(ch.question_ids);
}

/** Which challenge question the user should get next, or null when finished. */
export async function nextChallengeSlot(userId: string) {
  const db = createAdminClient();
  const ch = await getOrCreateChallenge();
  await db.from('challenge_runs').upsert({ user_id: userId, challenge_id: ch.id }, { ignoreDuplicates: true });
  const { data } = await db.from('attempts').select('question_id').eq('user_id', userId).eq('challenge_id', ch.id);
  const done = new Set((data ?? []).map((a) => a.question_id));
  const index = ch.question_ids.findIndex((id) => !done.has(id));
  return { challenge: ch, index: index < 0 ? null : index, mode: index < 0 ? null : challengeMode(index) };
}

export type RunSummary = {
  user_id: string;
  nickname: string;
  avatar_url: string | null;
  avatar_color: string;
  answered: number;
  correct: number;
  score: number;
  total_ms: number;
  finished: boolean;
};

/** Team overview for the current challenge: aggregates only, never anyone's individual answers. */
export async function challengeOverview(userId: string) {
  const db = createAdminClient();
  const ch = await getOrCreateChallenge();
  const [{ data: members }, { data: runs }, { data: attempts }] = await Promise.all([
    db.from('profiles').select('id, nickname, avatar_url, avatar_color').eq('is_member', true).not('nickname', 'is', null).order('created_at'),
    db.from('challenge_runs').select('user_id, score, finished_at').eq('challenge_id', ch.id),
    db.from('attempts').select('user_id, question_id, is_correct, response_ms').eq('challenge_id', ch.id),
  ]);

  const people: RunSummary[] = (members ?? []).map((m) => {
    const mine = (attempts ?? []).filter((a) => a.user_id === m.id);
    const run = (runs ?? []).find((r) => r.user_id === m.id);
    return {
      user_id: m.id,
      nickname: m.nickname,
      avatar_url: m.avatar_url,
      avatar_color: m.avatar_color,
      answered: mine.length,
      correct: mine.filter((a) => a.is_correct).length,
      score: run?.score ?? 0,
      total_ms: mine.reduce((s, a) => s + a.response_ms, 0),
      finished: Boolean(run?.finished_at),
    };
  });
  const finished = people.filter((p) => p.finished).sort((a, b) => b.score - a.score || a.total_ms - b.total_ms);
  const me = people.find((p) => p.user_id === userId)!;

  // "Ekipa je pala ovdje": the question the fewest finished players got right.
  let hardest: { questionId: string; knew: number; of: number } | null = null;
  if (finished.length) {
    const ids = new Set(finished.map((p) => p.user_id));
    for (const qid of ch.question_ids) {
      const knew = (attempts ?? []).filter((a) => a.question_id === qid && ids.has(a.user_id) && a.is_correct).length;
      if (!hardest || knew < hardest.knew) hardest = { questionId: qid, knew, of: finished.length };
    }
  }

  return { challenge: ch, week: isoWeek(new Date(ch.week_start)), people, finished, me, hardest, closesAt: new Date(new Date(ch.week_start).getTime() + 7 * 86_400_000) };
}

/** The user's own challenge answers with explanations and sources (only after finishing). */
export async function myChallengeAnswers(userId: string, ch: Challenge) {
  const db = createAdminClient();
  const [{ data: attempts }, { data: questions }] = await Promise.all([
    db.from('attempts').select('question_id, given_answer, is_correct, points').eq('user_id', userId).eq('challenge_id', ch.id),
    db.from('questions').select('id, data').in('id', ch.question_ids),
  ]);
  return ch.question_ids.map((id) => {
    const a = (attempts ?? []).find((x) => x.question_id === id);
    const q = (questions ?? []).find((x) => x.id === id)?.data;
    return {
      id,
      category: q?.category as string,
      question: q?.question as string,
      answer: q?.answer as string,
      explanation: q?.explanation as string,
      sources: (q?.verification?.sources ?? []) as { url: string; title: string }[],
      given: a?.given_answer ?? '',
      correct: Boolean(a?.is_correct),
      points: a?.points ?? 0,
    };
  });
}
