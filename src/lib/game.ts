// Server-only game logic. Uses the service role; every entry point takes the already authenticated user id.
import { checkTypedAnswer, normalizeVariants, type CheckableQuestion } from './answer-check';
import { checkBadges, ownedBadges, type EarnedBadge } from './badges';
import { lockedForPractice, nextChallengeSlot } from './challenge';
import { BOX_DAYS, BRZA, clueMultiplier, comboMultiplier, dayStreak, estimateRange, estimateScore, GODINE, MODES, nextProgress, PAROVI, scoreAnswer, TRAGOVI, TRUE_FALSE, weekStart, zagrebDate, type Mode } from './game-rules';
import { signToken, verifyToken } from './question-token';
import { createAdminClient } from './supabase/server';

type QuestionData = CheckableQuestion & {
  id: string;
  format: 'single' | 'abc' | 'list' | 'anagram';
  category: string;
  question: string;
  difficulty: 1 | 2 | 3;
  explanation: string;
  shortPrompt?: string;
  clues?: string[];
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
  /** Procjena broja: slider range (always contains the answer, never centred on it). */
  range?: { min: number; max: number; step: number };
  /** Tragovi: the clues revealed so far (the question text stays empty until all three are out). */
  clues?: string[];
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
  /** Procjena broja: the guess, the answer, how far off and the share of points (0–1). */
  estimate?: { given: number | null; answer: number; off: number; closeness: number };
  /** Tragovi: how much was revealed when answering (4 = the question), plus the full question and clues. */
  revealed?: number;
  question?: string;
  clues?: string[];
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
    db.from('questions').select('id, format, category, answer_type, team_got_wrong, clues:data->clues').eq('archived', false).then(must),
    db.from('user_progress').select('question_id, due_at, in_mistakes').eq('user_id', userId).then(must),
    lockedForPractice(userId),
  ]);
  const playable = (questions as { id: string; format: string; category: string; answer_type: string; team_got_wrong: boolean; clues: string[] | null }[]).filter(
    (q) =>
      (mode === 'kartice' || q.format !== 'list') &&
      (mode !== 'procjena' || q.answer_type === 'number' || q.answer_type === 'year') &&
      (mode !== 'tragovi' || (q.clues?.length ?? 0) > 0) &&
      !locked.has(q.id) &&
      (!onlyCategories?.length || onlyCategories.includes(q.category)),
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
  const ordered = [...due, ...fresh, ...rest];
  if (mode === 'parovi' || mode === 'godine') return pickBoards(ordered.map((q) => q.id), mode);
  return ordered.slice(0, size).map((q) => q.id);
}

/**
 * Groups the ordered ids into boards, all with a short prompt. Returns the boards flattened, in order.
 * Poveži parove: 4 questions from one category, no two equal answers.
 * Poredaj po godini: 5 year questions from any category, no two equal years.
 */
async function pickBoards(ordered: string[], mode: 'parovi' | 'godine') {
  const { boardSize, boards: count } = mode === 'parovi' ? PAROVI : GODINE;
  const rows = must(
    await createAdminClient().from('questions').select('id, category, data->>shortPrompt, data->>answer, data->>answerType').in('id', ordered),
  ) as { id: string; category: string; shortPrompt: string | null; answer: string; answerType: string }[];
  const byId = new Map(rows.map((r) => [r.id, r]));
  // Years are compared as answers too: a year question's answer is the year.
  const key = (r: (typeof rows)[number]) => normalize(r.answer);
  const open = new Map<string, string[]>();
  const boards: string[][] = [];
  for (const id of ordered) {
    const r = byId.get(id);
    if (!r?.shortPrompt || (mode === 'godine' && r.answerType !== 'year')) continue;
    const group = mode === 'parovi' ? r.category : 'all';
    const bucket = open.get(group) ?? [];
    if (bucket.some((other) => key(byId.get(other)!) === key(r))) continue;
    bucket.push(id);
    open.set(group, bucket);
    if (bucket.length === boardSize) {
      boards.push(bucket);
      open.delete(group);
      if (boards.length === count) break;
    }
  }
  return boards.flat();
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
  if (mode === 'parovi' || mode === 'godine') throw new Error('This mode is served as a board');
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
  if (mode === 'procjena') {
    if (q.numericValue === undefined) throw new Error('Not an estimate question');
    const values = [q.numericValue, ...q.distractors.map(Number).filter(Number.isFinite)];
    served.range = estimateRange(values, q.answerType === 'year');
  }
  if (mode === 'tragovi') {
    if (q.clues?.length !== 3) throw new Error('No clues');
    const servedAt = verifyToken(served.token)!.t;
    must(await createAdminClient().from('clue_reveals').insert({ user_id: userId, question_id: q.id, served_at: new Date(servedAt).toISOString(), revealed: 1 }));
    served.question = '';
    delete served.hint;
    served.clues = q.clues.slice(0, 1);
  }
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

type Progress = { box: number; correct_streak: number; in_mistakes: boolean; times_seen: number; times_correct: number };

/** The user's progress on a question before this answer. Throws if this serving was already answered. */
async function loadPrior(userId: string, questionId: string, servedAt: number) {
  const db = createAdminClient();
  const [answeredSinceServed, prev] = await Promise.all([
    db.from('attempts').select('id').eq('user_id', userId).eq('question_id', questionId).gte('created_at', new Date(servedAt).toISOString()).limit(1).then(must),
    db.from('user_progress').select('box, correct_streak, in_mistakes, times_seen, times_correct').eq('user_id', userId).eq('question_id', questionId).maybeSingle().then(must),
  ]);
  if (answeredSinceServed.length) throw new Error('Already answered');
  return prev as Progress | null;
}

/** Records the attempt and updates spaced repetition. */
async function record(
  userId: string,
  q: QuestionData,
  mode: Mode,
  servedAt: number,
  given: string,
  correct: boolean,
  points: number,
  now: Date,
  prev: Progress | null,
  challengeId: number | null = null,
) {
  const db = createAdminClient();
  const { cleared: _cleared, ...next } = nextProgress(prev, prev ? prev.in_mistakes : Boolean(q.teamGotWrong), correct, now);
  await Promise.all([
    db
      .from('attempts')
      .insert({
        user_id: userId,
        question_id: q.id,
        mode,
        given_answer: given.slice(0, 200),
        is_correct: correct,
        response_ms: Math.max(0, now.getTime() - servedAt),
        points,
        week_start: weekStart(now).toISOString(),
        challenge_id: challengeId,
      })
      .then(must),
    db
      .from('user_progress')
      .upsert({
        user_id: userId,
        question_id: q.id,
        ...next,
        times_seen: (prev?.times_seen ?? 0) + 1,
        times_correct: (prev?.times_correct ?? 0) + Number(correct),
        last_answered_at: now.toISOString(),
      })
      .then(must),
  ]);
}

/** Challenge answers always score, once per question, only while the challenge's week is open. */
async function challengeAnswer(userId: string, challengeId: number, questionId: string, now: Date) {
  const db = createAdminClient();
  const [ch, answered, run] = (await Promise.all([
    db.from('weekly_challenges').select('week_start, question_ids').eq('id', challengeId).single().then(must),
    db.from('attempts').select('question_id, is_correct').eq('user_id', userId).eq('challenge_id', challengeId).then(must),
    db.from('challenge_runs').select('score').eq('user_id', userId).eq('challenge_id', challengeId).single().then(must),
  ])) as [{ week_start: string; question_ids: string[] }, { question_id: string; is_correct: boolean }[], { score: number }];
  if (Date.parse(ch.week_start) !== weekStart(now).getTime()) throw new Error('Challenge closed');
  if (!ch.question_ids.includes(questionId)) throw new Error('Not in challenge');
  if (answered.some((a) => a.question_id === questionId)) throw new Error('Already answered');
  return { total: ch.question_ids.length, answered, score: run.score };
}

/** Brza runda: this run's earlier answers, newest first. */
async function runAnswers(userId: string, since: number) {
  return must(
    await createAdminClient()
      .from('attempts')
      .select('is_correct')
      .eq('user_id', userId)
      .eq('mode', 'brza')
      .gte('created_at', new Date(since).toISOString())
      .order('created_at', { ascending: false }),
  ) as { is_correct: boolean }[];
}

/** Tragovi: how many clues the server revealed for this serving. */
async function revealedClues(userId: string, questionId: string, servedAt: number) {
  const row = must(
    await createAdminClient()
      .from('clue_reveals')
      .select('revealed')
      .eq('user_id', userId)
      .eq('question_id', questionId)
      .eq('served_at', new Date(servedAt).toISOString())
      .maybeSingle(),
  ) as { revealed: number } | null;
  if (!row) throw new Error('Unknown serving');
  return row.revealed;
}

export async function submitAnswer(userId: string, token: string, given: string): Promise<AnswerResult> {
  const t = await checkToken(userId, token, false);
  const now = new Date();
  if (t.m === 'brza' && (t.r === undefined || runOver(t.r, now.getTime()))) throw new Error('Time is up');
  // Everything the answer needs is read at once: the player is waiting for the reveal.
  const [{ q }, prev, owned, challenge, earlier, runAttempts, revealed] = await Promise.all([
    loadQuestion(t.q),
    loadPrior(userId, t.q, t.t),
    ownedBadges(userId),
    t.c !== undefined ? challengeAnswer(userId, t.c, t.q, now) : undefined,
    t.c === undefined && scoredThisWeek(userId, t.q, now),
    t.m === 'brza' ? runAnswers(userId, t.r!) : undefined,
    t.m === 'tragovi' ? revealedClues(userId, t.q, t.t) : undefined,
  ]);
  // Procjena broja: scored by closeness; "correct" (for repetition) only when very close.
  const estimate =
    t.m === 'procjena' && q.numericValue !== undefined
      ? (() => {
          const guess = given.trim() === '' ? NaN : Number(given.replace(/\s/g, '').replace(',', '.'));
          return { given: guess, answer: q.numericValue, ...estimateScore(guess, q.numericValue, q.answerType === 'year') };
        })()
      : undefined;
  const check = estimate
    ? { correct: estimate.correct, typo: false }
    : t.m === 'tocno'
      ? { correct: TRUE_FALSE.includes(given as (typeof TRUE_FALSE)[number]) && (given === 'Točno') === (t.p === q.answer), typo: false }
      : MODES[t.m].typed
        ? checkTypedAnswer(given, q)
        : { correct: given === q.answer, typo: false };
  // Točno ili netočno stores what was judged, so the attempt reads "Točno: Kina".
  if (t.m === 'tocno') given = `${given}: ${t.p}`;
  const score = scoreAnswer(q.difficulty, now.getTime() - t.t, t.m);
  const base = Math.round(score.base * score.multiplier);

  if (challenge) {
    const { total, answered } = challenge;
    const points = check.correct ? score.points : 0;
    await record(userId, q, t.m, t.t, given, check.correct, points, now, prev, t.c);

    const finished = answered.length + 1 >= total;
    must(
      await createAdminClient()
        .from('challenge_runs')
        .update({ score: challenge.score + points, ...(finished && { finished_at: now.toISOString() }) })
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
      newBadges: await checkBadges(userId, { perfectChallenge: perfect, owned }),
      challengeFinished: finished,
    };
  }

  // Brza runda: the combo counts this run's correct answers in a row (from the server's own records), including this one.
  let combo: number | undefined;
  if (runAttempts) {
    const before = runAttempts.findIndex((a) => !a.is_correct);
    combo = comboMultiplier(check.correct ? (before === -1 ? runAttempts.length : before) + 1 : 0);
  }
  const factor = estimate ? estimate.closeness : check.correct ? (combo ?? 1) * (revealed ? clueMultiplier(revealed) : 1) : 0;
  const points = !earlier ? Math.round(score.points * factor) : 0;

  await record(userId, q, t.m, t.t, given, check.correct, points, now, prev);
  return {
    ...reveal(q),
    correct: check.correct,
    typo: Boolean(check.typo),
    points,
    base: points ? Math.round(base * (estimate?.closeness ?? 1)) : 0,
    // Speed bonus only; in Brza runda `points` also includes the combo.
    bonus: points ? (estimate ? points - Math.round(base * estimate.closeness) : score.points - base) : 0,
    repeatThisWeek: (check.correct || (estimate?.closeness ?? 0) > 0) && earlier,
    newBadges: await checkBadges(userId, { owned }),
    ...(combo !== undefined && { combo }),
    ...(estimate && {
      estimate: { given: Number.isFinite(estimate.given) ? estimate.given : null, answer: estimate.answer, off: estimate.off, closeness: estimate.closeness },
    }),
    ...(revealed !== undefined && { revealed, question: q.question, clues: q.clues }),
  };
}

/** Tragovi: reveals the next clue (after the third, the question itself) and remembers it on the server. */
export async function nextClue(userId: string, token: string) {
  const t = await checkToken(userId, token, false);
  if (t.m !== 'tragovi') throw new Error('Invalid token');
  const db = createAdminClient();
  const key = { user_id: userId, question_id: t.q, served_at: new Date(t.t).toISOString() };
  const row = must(await db.from('clue_reveals').select('revealed').match(key).maybeSingle()) as { revealed: number } | null;
  if (!row) throw new Error('Unknown serving');
  const revealed = Math.min(TRAGOVI.multipliers.length, row.revealed + 1);
  if (revealed !== row.revealed) must(await db.from('clue_reveals').update({ revealed }).match(key));
  const { q } = await loadQuestion(t.q);
  return { revealed, multiplier: clueMultiplier(revealed), clues: q.clues!.slice(0, Math.min(3, revealed)), question: revealed > 3 ? q.question : undefined };
}

/** Outside the weekly challenge a question scores only on its first attempt of the week. */
async function scoredThisWeek(userId: string, questionId: string, now: Date) {
  const earlier = must(
    await createAdminClient()
      .from('attempts')
      .select('id')
      .eq('user_id', userId)
      .eq('question_id', questionId)
      .is('challenge_id', null)
      .neq('mode', 'kartice')
      .gte('created_at', weekStart(now).toISOString())
      .limit(1),
  );
  return earlier.length > 0;
}

/** Poveži parove board as the browser sees it: prompts in order, answers shuffled; the pairing stays on the server. */
export type ServedBoard = { token: string; category: string; prompts: { id: string; prompt: string }[]; answers: string[] };
export type BoardPair = { id: string; question: string; prompt: string; given: string; result: AnswerResult };

export async function serveBoard(userId: string, ids: string[]): Promise<ServedBoard> {
  if (ids.length !== PAROVI.boardSize) throw new Error('Bad board');
  const locked = await lockedForPractice(userId);
  if (ids.some((id) => locked.has(id))) throw new Error('Question is in the current challenge');
  const qs = await Promise.all(ids.map(async (id) => (await loadQuestion(id)).q));
  const answers = new Set(qs.map((q) => normalize(q.answer)));
  if (qs.some((q) => !q.shortPrompt || q.category !== qs[0].category) || answers.size !== qs.length) throw new Error('Bad board');
  return {
    token: signToken({ u: userId, q: ids.join(','), m: 'parovi', t: Date.now() }),
    category: qs[0].category,
    prompts: qs.map((q) => ({ id: q.id, prompt: q.shortPrompt! })),
    answers: shuffle(qs.map((q) => q.answer)),
  };
}

/** Checks the pairing (prompt id -> chosen answer). Every pair is scored and recorded like a separate question. */
export async function submitBoard(userId: string, token: string, pairs: Record<string, string>) {
  const t = await checkToken(userId, token, false);
  if (t.m !== 'parovi') throw new Error('Invalid token');
  const now = new Date();
  const answerPair = async (id: string): Promise<BoardPair> => {
    const [{ q }, prev, earlier] = await Promise.all([loadQuestion(id), loadPrior(userId, id, t.t), scoredThisWeek(userId, id, now)]);
    const given = String(pairs[id] ?? '');
    const correct = given === q.answer;
    const score = scoreAnswer(q.difficulty, now.getTime() - t.t, 'parovi');
    const base = Math.round(score.base * score.multiplier);
    const points = correct && !earlier ? score.points : 0;
    await record(userId, q, 'parovi', t.t, given, correct, points, now, prev);
    return {
      id,
      question: q.question,
      prompt: q.shortPrompt ?? '',
      given,
      result: { ...reveal(q), correct, typo: false, points, base: points ? base : 0, bonus: points ? points - base : 0, repeatThisWeek: correct && earlier, newBadges: [] },
    };
  };
  const results = await Promise.all(t.q.split(',').map(answerPair));
  return { pairs: results, newBadges: await checkBadges(userId) };
}

/** Poredaj po godini board as the browser sees it: events in a shuffled order, without years. */
export type ServedTimeline = { token: string; items: { id: string; prompt: string }[] };
export type TimelineItem = { id: string; question: string; category: string; prompt: string; year: number; placed: number; result: AnswerResult };

export async function serveTimeline(userId: string, ids: string[]): Promise<ServedTimeline> {
  if (ids.length !== GODINE.boardSize) throw new Error('Bad board');
  const locked = await lockedForPractice(userId);
  if (ids.some((id) => locked.has(id))) throw new Error('Question is in the current challenge');
  const qs = await Promise.all(ids.map(async (id) => (await loadQuestion(id)).q));
  if (qs.some((q) => q.answerType !== 'year' || !q.shortPrompt) || new Set(qs.map((q) => q.numericValue)).size !== qs.length) throw new Error('Bad board');
  const sorted = [...qs].sort((a, b) => a.numericValue! - b.numericValue!).map((q) => q.id);
  // Never start with the board already in the right order.
  let items = shuffle(qs);
  while (items.every((q, i) => q.id === sorted[i])) items = shuffle(qs);
  return {
    token: signToken({ u: userId, q: ids.join(','), m: 'godine', t: Date.now() }),
    items: items.map((q) => ({ id: q.id, prompt: q.shortPrompt! })),
  };
}

/** Checks the order (oldest first). An event is correct when it sits where it belongs; each one is scored and recorded. */
export async function submitTimeline(userId: string, token: string, order: string[]) {
  const t = await checkToken(userId, token, false);
  if (t.m !== 'godine') throw new Error('Invalid token');
  const ids = t.q.split(',');
  if (order.length !== ids.length || [...order].sort().join() !== [...ids].sort().join()) throw new Error('Bad order');
  const now = new Date();
  const qs = await Promise.all(order.map(async (id) => (await loadQuestion(id)).q));
  const sorted = [...qs].sort((a, b) => a.numericValue! - b.numericValue!).map((q) => q.id);
  const answerItem = async (q: QuestionData, placed: number): Promise<TimelineItem> => {
    const [prev, earlier] = await Promise.all([loadPrior(userId, q.id, t.t), scoredThisWeek(userId, q.id, now)]);
    const correct = sorted[placed] === q.id;
    const score = scoreAnswer(q.difficulty, now.getTime() - t.t, 'godine');
    const base = Math.round(score.base * score.multiplier);
    const points = correct && !earlier ? score.points : 0;
    await record(userId, q, 'godine', t.t, `${placed + 1}. mjesto`, correct, points, now, prev);
    return {
      id: q.id,
      question: q.question,
      category: q.category,
      prompt: q.shortPrompt ?? '',
      year: q.numericValue!,
      placed,
      result: { ...reveal(q), correct, typo: false, points, base: points ? base : 0, bonus: points ? points - base : 0, repeatThisWeek: correct && earlier, newBadges: [] },
    };
  };
  const items = await Promise.all(qs.map(answerItem));
  return { items, newBadges: await checkBadges(userId) };
}

const normalize = (s: string) => normalizeVariants(s)[0];

/** Flashcard flip: reveals the answer and how many days "Znao sam" would push the card. */
export async function flipCard(userId: string, token: string) {
  const t = await checkToken(userId, token, true);
  const [{ q }, prev] = await Promise.all([
    loadQuestion(t.q),
    createAdminClient().from('user_progress').select('box').eq('user_id', userId).eq('question_id', t.q).maybeSingle<{ box: number }>().then(must),
  ]);
  return { ...reveal(q), knewDays: BOX_DAYS[Math.min(5, (prev?.box ?? 1) + 1)] };
}

export async function gradeCard(userId: string, token: string, knew: boolean) {
  const t = await checkToken(userId, token, true);
  const [{ q }, prev] = await Promise.all([loadQuestion(t.q), loadPrior(userId, t.q, t.t)]);
  await record(userId, q, 'kartice', t.t, knew ? 'Znao sam' : 'Nisam znao', knew, 0, new Date(), prev);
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
