// All game numbers in one place (CLAUDE.md is the source of truth where it differs from docs/design/06-pravila-igre.md).

export const TIME_ZONE = 'Europe/Zagreb';
/** The quiz is on Wednesdays at 19:00; the week closes one hour earlier. */
export const QUIZ = { weekday: 3, hour: 19, closeHoursBefore: 1 } as const;

/** `bonusSec`: the speed bonus fades to 0 at this many seconds (for Poveži parove: per board of 4 pairs). */
export const MODES = {
  ponudeni: { multiplier: 1, typed: false, ranked: true, roundSize: 20, bonusSec: 30 },
  upisi: { multiplier: 1.5, typed: true, ranked: true, roundSize: 20, bonusSec: 45 },
  greske: { multiplier: 1, typed: false, ranked: true, roundSize: 20, bonusSec: 30 },
  kartice: { multiplier: 0, typed: false, ranked: false, roundSize: 15, bonusSec: 30 },
  tocno: { multiplier: 0.5, typed: false, ranked: true, roundSize: 20, bonusSec: 30 },
  brza: { multiplier: 1, typed: false, ranked: true, roundSize: 40, bonusSec: 30 },
  parovi: { multiplier: 0.75, typed: false, ranked: true, roundSize: 20, bonusSec: 60 },
  godine: { multiplier: 1, typed: false, ranked: true, roundSize: 20, bonusSec: 60 },
  procjena: { multiplier: 1, typed: false, ranked: true, roundSize: 15, bonusSec: 45 },
  tragovi: { multiplier: 1, typed: true, ranked: true, roundSize: 10, bonusSec: 45 },
} as const;

/** Tragovi: points multiplier by how much was revealed (1, 2 or 3 clues, or the question itself after the third). */
export const TRAGOVI = { multipliers: [2, 1.5, 1, 0.5] } as const;
export const clueMultiplier = (revealed: number) => TRAGOVI.multipliers[Math.min(Math.max(revealed, 1), TRAGOVI.multipliers.length) - 1];

/**
 * Procjena broja: points fall linearly from full (exact) to 0 at ±25 years or ±25 % of the answer.
 * For spaced repetition an estimate counts as correct within ±2 years or ±5 %.
 */
export const PROCJENA = { yearTolerance: 25, numberShare: 0.25, closeYears: 2, closeShare: 0.05 } as const;

/**
 * Slider range for an estimate, from the answer and its distractors, widened by a random amount on each side
 * so the answer is not simply in the middle. Always contains every value.
 */
export function estimateRange(values: number[], isYear: boolean, rand = Math.random) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const base = Math.max(hi - lo, isYear ? 20 : Math.max(4, Math.abs(hi) * 0.2));
  const rawMin = lo - base * (0.3 + 0.7 * rand());
  const rawMax = hi + base * (0.3 + 0.7 * rand());
  const span = rawMax - rawMin;
  const step = span <= 300 ? 1 : 10 ** (Math.floor(Math.log10(span)) - 2);
  let min = Math.floor(rawMin / step) * step;
  let max = Math.ceil(rawMax / step) * step;
  if (!isYear && lo >= 0) min = Math.max(0, min);
  if (isYear) max = Math.max(hi, Math.min(max, new Date().getFullYear()));
  return { min, max, step };
}

export function estimateScore(guess: number, answer: number, isYear: boolean) {
  const off = Math.abs(guess - answer);
  const tolerance = isYear ? PROCJENA.yearTolerance : Math.max(1, Math.abs(answer) * PROCJENA.numberShare);
  const close = isYear ? off <= PROCJENA.closeYears : off <= Math.abs(answer) * PROCJENA.closeShare;
  const closeness = Number.isFinite(guess) ? Math.round(Math.max(0, 1 - off / tolerance) * 1000) / 1000 : 0;
  return { off, closeness, correct: Number.isFinite(guess) && close };
}

/** Poveži parove: boards of 4 short prompts and 4 answers from one category. */
export const PAROVI = { boardSize: 4, boards: 5 } as const;
/** Poredaj po godini: boards of 5 events with different years, any category. */
export const GODINE = { boardSize: 5, boards: 4 } as const;
export type Mode = keyof typeof MODES;
export const isMode = (m: string): m is Mode => m in MODES;

/** Brza runda: 60 s measured on the server (plus network grace); correct answers in a row multiply the points. */
export const BRZA = { seconds: 60, graceMs: 2000, combo: [[10, 3], [5, 2], [3, 1.5]] as [number, number][] };
/** `streak` counts correct answers in a row including the current one. */
export const comboMultiplier = (streak: number) => BRZA.combo.find(([n]) => streak >= n)?.[1] ?? 1;

/** Točno ili netočno: the two answers the player can give. */
export const TRUE_FALSE = ['Točno', 'Netočno'] as const;

/** Leitner box -> days until the next review (box 1 = same day). */
export const BOX_DAYS: Record<number, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };
/** A question leaves Moje greške after this many correct answers in a row. */
export const MISTAKE_CLEAR_STREAK = 2;

const DAY = 86_400_000;

/** Points for one answer: 100 x difficulty, plus up to 50 % speed bonus fading to 0 at `bonusSec` (30 s, 45 s typed), times the mode multiplier. */
export function scoreAnswer(difficulty: number, elapsedMs: number, mode: Mode) {
  const base = 100 * difficulty;
  const limitMs = MODES[mode].bonusSec * 1000;
  const bonus = Math.round(base * 0.5 * Math.max(0, 1 - elapsedMs / limitMs));
  const multiplier = MODES[mode].multiplier;
  return { base, bonus, multiplier, points: Math.round((base + bonus) * multiplier) };
}

/** Next Leitner state after an answer. `prevMistake` is whether the question was in Moje greške before. */
export function nextProgress(
  prev: { box: number; correct_streak: number } | null,
  prevMistake: boolean,
  correct: boolean,
  now: Date,
) {
  const box = correct ? Math.min(5, (prev?.box ?? 1) + 1) : 1;
  const correctStreak = correct ? (prev?.correct_streak ?? 0) + 1 : 0;
  const inMistakes = correct ? prevMistake && correctStreak < MISTAKE_CLEAR_STREAK : true;
  return {
    box,
    correct_streak: correctStreak,
    in_mistakes: inMistakes,
    due_at: new Date(now.getTime() + BOX_DAYS[box] * DAY).toISOString(),
    cleared: prevMistake && !inMistakes,
  };
}

const offsetMs = (d: Date) => {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, timeZoneName: 'longOffset' })
    .formatToParts(d)
    .find((p) => p.type === 'timeZoneName')!.value; // "GMT+01:00"
  const m = name.match(/([+-])(\d{2}):(\d{2})/);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) * 60_000 : 0;
};

/** Zagreb calendar date as YYYY-MM-DD. */
export const zagrebDate = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(d);

/** Day of week in Zagreb, 0 = Sunday. */
export const zagrebWeekday = (d: Date) =>
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(
    new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, weekday: 'short' }).format(d),
  );

/** Start of the scoring week containing `now`: the latest Wednesday 18:00 Zagreb time at or before `now`. */
export function weekStart(now: Date) {
  const [y, m, d] = zagrebDate(now).split('-').map(Number);
  const back = (zagrebWeekday(now) - QUIZ.weekday + 7) % 7;
  const at = (daysBack: number) => {
    // DST never changes on a Wednesday evening, so the offset at the guess is the offset of that wall-clock time.
    const guess = Date.UTC(y, m - 1, d - daysBack, QUIZ.hour - QUIZ.closeHoursBefore);
    return new Date(guess - offsetMs(new Date(guess)));
  };
  const start = at(back);
  return start.getTime() > now.getTime() ? at(back + 7) : start;
}

/** Days in a row with activity, ending today (or yesterday if nothing yet today). */
export function dayStreak(activeDates: Set<string>, now: Date) {
  let day = new Date(now);
  if (!activeDates.has(zagrebDate(day))) day = new Date(day.getTime() - DAY);
  let n = 0;
  while (activeDates.has(zagrebDate(day))) {
    n++;
    day = new Date(day.getTime() - DAY);
  }
  return n;
}

/** ISO week number of the Zagreb calendar date of `d` ("48. tjedan"). */
export function isoWeek(d: Date) {
  const [y, m, day] = zagrebDate(d).split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, day));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  return Math.ceil(((t.getTime() - yearStart) / DAY + 1) / 7);
}

export const CHALLENGE = { size: 20, fromLatestNight: 6, generated: 8 } as const;
/** Challenge questions alternate between options and typed answers, same for everyone. */
export const challengeMode = (index: number): Mode => (index % 2 ? 'upisi' : 'ponudeni');

/** Team roles: a category counts for a member after this many answers; covered at this accuracy. */
export const TEAM = { minAnswers: 10, coveredAt: 0.7, minFocus: 2, maxFocus: 3 } as const;

/** Days until the next quiz Wednesday (0 on Wednesday). */
export const daysUntilQuiz = (now: Date) => (QUIZ.weekday - zagrebWeekday(now) + 7) % 7;
