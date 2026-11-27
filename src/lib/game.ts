// Server-only game logic. Uses the service role; every entry point takes the already authenticated user id.
import { checkTypedAnswer, type CheckableQuestion } from './answer-check';
import { checkBadges, type EarnedBadge } from './badges';
import { lockedForPractice, nextChallengeSlot } from './challenge';
import { BOX_DAYS, BRZA, comboMultiplier, dayStreak, MODES, nextProgress, scoreAnswer, TRUE_FALSE, weekStart, zagrebDate, type Mode } from './game-rules';
import { signToken, verifyToken } from './question-token';
import { createAdminClient } from './supabase/server';

type QuestionData = CheckableQuestion & {
  id: string;
  format: 'single' | 'abc' | 'list' | 'anagram';
  category: string;
  question: string;
  difficulty: 1 | 2 | 3;
  explanation: string;
  teamGotWrong?: boolean;
  verification: { sources: { url: string; title: string }[] };
};

/** What the browser gets before answering: never the answer or which option is correct. */
export type ServedQuestion = {
  token: string;
  id: string;
  category: string;
  question: string;
  answerType: QuestionData['answerType'];
  hint?: string;
  scrambled?: string;
  options?: string[];
  /** Točno ili netočno: the answer to judge (the real one or a distractor, 50/50). */
  proposal?: string;
};

export type Reveal = {
  answer: string;
  explanation: string;
  sources: { url: string; title: string }[];
};

export type AnswerResult = Reveal & {
  correct: boolean;
  typo: boolean;
  points: number;
  base: number;
  bonus: number;
  repeatThisWeek: boolean;
  newBadges: EarnedBadge[];
  challengeFinished?: boolean;
  /** Brza runda: the combo multiplier applied to this answer. */
  combo?: number;
};

const shuffle = <T>(a: T[]) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

const must = <T>({ data, error }: { data: T | null; error: unknown }): T => {
  if (error) throw error;
  return data as T;
};

const reveal = (q: QuestionData): Reveal => ({
  answer: q.answer,
  explanation: q.explanation,
  sources: q.verification.sources,
});

async function loadQuestion(id: string) {
  const row = must(
    await createAdminClient()
      .from('questions')
      .select('data, archived, question_groups(data)')
      .eq('id', id)
      .maybeSingle<{ data: QuestionData; archived: boolean; question_groups: { data: { hint?: string } } | null }>(),
  );
  if (!row || row.archived) throw new Error('Question not found');
  return { q: row.data, hint: row.question_groups?.data.hint };
}

/**
 * Question ids for a round: due reviews first, then unseen (team mistakes first), then the rest at random.
 * Questions of the current weekly challenge stay hidden until the user has finished it.
 */
export async function pickRound(userId: string, mode: Mode, onlyCategories?: string[]): Promise<string[]> {
  const db = createAdminClient();
  const [questions, progress, locked] = await Promise.all([
    db.from('questions').select('id, format, category, team_got_wrong').eq('archived', false).then(must),
    db.from('user_progress').select('question_id, due_at, in_mistakes').eq('user_id', userId).then(must),
    lockedForPractice(userId),
  ]);
  const playable = (questions as { id: string; format: string; category: string; team_got_wrong: boolean }[]).filter(
    (q) => (mode === 'kartice' || q.format !== 'list') && !locked.has(q.id) && (!onlyCategories?.length || onlyCategories.includes(q.category)),
  );
  const p = new Map((progress as { question_id: string; due_at: string; in_mistakes: boolean }[]).map((r) => [r.question_id, r]));
  const size = MODES[mode].roundSize;

  if (mode === 'greske') {
    return shuffle(playable.filter((q) => p.get(q.id)?.in_mistakes ?? q.team_got_wrong))
      .slice(0, size)
      .map((q) => q.id);
  }

  const now = Date.now();
  const due = playable
    .filter((q) => p.has(q.id) && Date.parse(p.get(q.id)!.due_at) <= now)
    .sort((a, b) => Date.parse(p.get(a.id)!.due_at) - Date.parse(p.get(b.id)!.due_at));
  const fresh = shuffle(playable.filter((q) => !p.has(q.id))).sort((a, b) => Number(b.team_got_wrong) - Number(a.team_got_wrong));
  const rest = shuffle(playable.filter((q) => p.has(q.id) && Date.parse(p.get(q.id)!.due_at) > now));
  return [...due, ...fresh, ...rest].slice(0, size).map((q) => q.id);
}

const runOver = (runStart: number, now: number) => now > runStart + BRZA.seconds * 1000 + BRZA.graceMs;

/** Starts a Brza runda: the signed start time that every question of the run carries. */
export const startRun = (userId: string) => signToken({ u: userId, q: 'run', m: 'brza', t: Date.now() });

/** Start time of a valid, still running Brza runda token of this user. */
export function runStart(userId: string, runToken: string) {
  const t = verifyToken(runToken);
  if (!t || t.u !== userId || t.q !== 'run' || t.m !== 'brza') throw new Error('Invalid run');
  if (runOver(t.t, Date.now())) throw new Error('Time is up');
  return t.t;
}

export async function serveQuestion(userId: string, id: string, mode: Mode, challengeId?: number, run?: number): Promise<ServedQuestion> {
  if (challengeId === undefined && (await lockedForPractice(userId)).has(id)) throw new Error('Question is in the current challenge');
  if (mode === 'brza' && run === undefined) throw new Error('Brza runda needs a run');
  const { q, hint } = await loadQuestion(id);
  const proposal = mode === 'tocno' ? (Math.random() < 0.5 ? q.answer : shuffle(q.distractors)[0]) : undefined;
  const served: ServedQuestion = {
    token: signToken({
      u: userId,
      q: q.id,
      m: mode,
      t: Date.now(),
      ...(challengeId !== undefined && { c: challengeId }),
      ...(proposal !== undefined && { p: proposal }),
      ...(mode === 'brza' && { r: run }),
    }),
    id: q.id,
    category: q.category,
    question: q.question,
    answerType: q.answerType,
    hint,
  };
  if (q.format === 'anagram') served.scrambled = shuffle([...q.answer.toLocaleUpperCase('hr').replace(/\s/g, '')]).join('');
  if (mode === 'ponudeni' || mode === 'greske' || mode === 'brza') served.options = shuffle([q.answer, ...q.distractors]);
  if (proposal !== undefined) served.proposal = proposal;
  return served;
}

/** Next unanswered challenge question for this user, or null when they are done. */
export async function serveChallengeQuestion(userId: string) {
  const slot = await nextChallengeSlot(userId);
  if (slot.index === null) return null;
  const question = await serveQuestion(userId, slot.challenge.question_ids[slot.index], slot.mode!, slot.challenge.id);
  return { question, index: slot.index, total: slot.challenge.question_ids.length };
}

async function checkToken(userId: string, token: string, kartice: boolean) {
  const t = verifyToken(token);
  if (!t || t.u !== userId || (t.m === 'kartice') !== kartice) throw new Error('Invalid token');
  return t;
}

/** Records the attempt and updates spaced repetition. Throws if this serving was already answered. */
async function record(
  userId: string,
  q: QuestionData,
  mode: Mode,
  servedAt: number,
  given: string,
  correct: boolean,
  points: number,
  now: Date,
  challengeId: number | null = null,
) {
  const db = createAdminClient();
  const answeredSinceServed = must(
    await db.from('attempts').select('id').eq('user_id', userId).eq('question_id', q.id).gte('created_at', new Date(servedAt).toISOString()).limit(1),
  );
  if (answeredSinceServed.length) throw new Error('Already answered');

  must(
    await db.from('attempts').insert({
      user_id: userId,
      question_id: q.id,
      mode,
      given_answer: given.slice(0, 200),
      is_correct: correct,
      response_ms: Math.max(0, now.getTime() - servedAt),
      points,
      week_start: weekStart(now).toISOString(),
      challenge_id: challengeId,
    }),
  );

  const prev = must(
    await db.from('user_progress').select('box, correct_streak, in_mistakes, times_seen, times_correct').eq('user_id', userId).eq('question_id', q.id).maybeSingle(),
  ) as { box: number; correct_streak: number; in_mistakes: boolean; times_seen: number; times_correct: number } | null;
  const { cleared: _cleared, ...next } = nextProgress(prev, prev ? prev.in_mistakes : Boolean(q.teamGotWrong), correct, now);
  must(
    await db.from('user_progress').upsert({
      user_id: userId,
      question_id: q.id,
      ...next,
      times_seen: (prev?.times_seen ?? 0) + 1,
      times_correct: (prev?.times_correct ?? 0) + Number(correct),
      last_answered_at: now.toISOString(),
    }),
  );
}

/** Challenge answers always score, once per question, only while the challenge's week is open. */
async function challengeAnswer(userId: string, challengeId: number, q: QuestionData, now: Date) {
  const db = createAdminClient();
  const ch = must(await db.from('weekly_challenges').select('week_start, question_ids').eq('id', challengeId).single()) as { week_start: string; question_ids: string[] };
  if (Date.parse(ch.week_start) !== weekStart(now).getTime()) throw new Error('Challenge closed');
  if (!ch.question_ids.includes(q.id)) throw new Error('Not in challenge');
  const answered = must(await db.from('attempts').select('question_id, is_correct').eq('user_id', userId).eq('challenge_id', challengeId)) as {
    question_id: string;
    is_correct: boolean;
  }[];
  if (answered.some((a) => a.question_id === q.id)) throw new Error('Already answered');
  return { total: ch.question_ids.length, answered };
}

export async function submitAnswer(userId: string, token: string, given: string): Promise<AnswerResult> {
  const t = await checkToken(userId, token, false);
  const now = new Date();
  const { q } = await loadQuestion(t.q);
  if (t.m === 'brza' && (t.r === undefined || runOver(t.r, now.getTime()))) throw new Error('Time is up');
  const check =
    t.m === 'tocno'
      ? { correct: TRUE_FALSE.includes(given as (typeof TRUE_FALSE)[number]) && (given === 'Točno') === (t.p === q.answer), typo: false }
      : MODES[t.m].typed
        ? checkTypedAnswer(given, q)
        : { correct: given === q.answer, typo: false };
  // Točno ili netočno stores what was judged, so the attempt reads "Točno: Kina".
  if (t.m === 'tocno') given = `${given}: ${t.p}`;
  const score = scoreAnswer(q.difficulty, now.getTime() - t.t, t.m);
  const base = Math.round(score.base * score.multiplier);

  if (t.c !== undefined) {
    const { total, answered } = await challengeAnswer(userId, t.c, q, now);
    const points = check.correct ? score.points : 0;
    await record(userId, q, t.m, t.t, given, check.correct, points, now, t.c);

    const db = createAdminClient();
    const finished = answered.length + 1 >= total;
    const run = must(await db.from('challenge_runs').select('score').eq('user_id', userId).eq('challenge_id', t.c).single()) as { score: number };
    must(
      await db
        .from('challenge_runs')
        .update({ score: run.score + points, ...(finished && { finished_at: now.toISOString() }) })
        .eq('user_id', userId)
        .eq('challenge_id', t.c),
    );
    const perfect = finished && check.correct && answered.every((a) => a.is_correct);
    return {
      ...reveal(q),
      correct: check.correct,
      typo: Boolean(check.typo),
      points,
      base: points ? base : 0,
      bonus: points ? points - base : 0,
      repeatThisWeek: false,
      newBadges: await checkBadges(userId, { perfectChallenge: perfect }),
      challengeFinished: finished,
    };
  }

  // Outside the weekly challenge a question scores only on its first attempt of the week.
  const earlier = must(
    await createAdminClient()
      .from('attempts')
      .select('id')
      .eq('user_id', userId)
      .eq('question_id', q.id)
      .is('challenge_id', null)
      .neq('mode', 'kartice')
      .gte('created_at', weekStart(now).toISOString())
      .limit(1),
  );
  // Brza runda: the combo counts this run's correct answers in a row (from the server's own records), including this one.
  let combo: number | undefined;
  if (t.m === 'brza') {
    const runAttempts = must(
      await createAdminClient()
        .from('attempts')
        .select('is_correct')
        .eq('user_id', userId)
        .eq('mode', 'brza')
        .gte('created_at', new Date(t.r!).toISOString())
        .order('created_at', { ascending: false }),
    ) as { is_correct: boolean }[];
    const before = runAttempts.findIndex((a) => !a.is_correct);
    combo = comboMultiplier(check.correct ? (before === -1 ? runAttempts.length : before) + 1 : 0);
  }
  const points = check.correct && !earlier.length ? Math.round(score.points * (combo ?? 1)) : 0;

  await record(userId, q, t.m, t.t, given, check.correct, points, now);
  return {
    ...reveal(q),
    correct: check.correct,
    typo: Boolean(check.typo),
    points,
    base: points ? base : 0,
    // Speed bonus only; in Brza runda `points` also includes the combo.
    bonus: points ? score.points - base : 0,
    repeatThisWeek: check.correct && earlier.length > 0,
    newBadges: await checkBadges(userId),
    ...(combo !== undefined && { combo }),
  };
}

/** Flashcard flip: reveals the answer and how many days "Znao sam" would push the card. */
export async function flipCard(userId: string, token: string) {
  const t = await checkToken(userId, token, true);
  const { q } = await loadQuestion(t.q);
  const prev = must(
    await createAdminClient().from('user_progress').select('box').eq('user_id', userId).eq('question_id', q.id).maybeSingle(),
  ) as { box: number } | null;
  return { ...reveal(q), knewDays: BOX_DAYS[Math.min(5, (prev?.box ?? 1) + 1)] };
}

export async function gradeCard(userId: string, token: string, knew: boolean) {
  const t = await checkToken(userId, token, true);
  const { q } = await loadQuestion(t.q);
  await record(userId, q, 'kartice', t.t, knew ? 'Znao sam' : 'Nisam znao', knew, 0, new Date());
  return checkBadges(userId);
}

export async function homeStats(userId: string) {
  const db = createAdminClient();
  const now = new Date();
  const since = new Date(now.getTime() - 400 * 86_400_000).toISOString();
  const [questions, progress, attempts, mistakes] = await Promise.all([
    db.from('questions').select('id').eq('archived', false).then(must),
    db.from('user_progress').select('question_id, due_at').eq('user_id', userId).then(must),
    db.from('attempts').select('created_at').eq('user_id', userId).gte('created_at', since).then(must),
    db.from('user_progress').select('question_id', { count: 'exact', head: true }).eq('user_id', userId).eq('in_mistakes', true),
  ]);
  const live = new Set((questions as { id: string }[]).map((q) => q.id));
  const prog = (progress as { question_id: string; due_at: string }[]).filter((p) => live.has(p.question_id));
  return {
    due: prog.filter((p) => Date.parse(p.due_at) <= now.getTime()).length,
    fresh: live.size - prog.length,
    streak: dayStreak(new Set((attempts as { created_at: string }[]).map((a) => zagrebDate(new Date(a.created_at)))), now),
    mistakes: mistakes.count ?? 0,
  };
}

export type LeaderRow = { user_id: string; nickname: string; avatar_url: string | null; avatar_color: string; points: number; correct: number; total_ms: number };

/** Weekly (current or previous week) or all-time leaderboard. Ties: less total answering time wins. */
export async function leaderboard(period: 'tjedna' | 'prosli' | 'ukupna'): Promise<LeaderRow[]> {
  const db = createAdminClient();
  const thisWeek = weekStart(new Date());
  const week = period === 'prosli' ? weekStart(new Date(thisWeek.getTime() - 1)) : thisWeek;
  const query =
    period === 'ukupna'
      ? db.from('leaderboard_all_time').select('*')
      : db.from('leaderboard_weekly').select('*').eq('week_start', week.toISOString());
  return must(await query.order('points', { ascending: false }).order('total_ms', { ascending: true })) as LeaderRow[];
}
