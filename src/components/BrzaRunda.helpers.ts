import { BRZA, comboMultiplier } from '@/lib/game-rules';

/** 1.5 -> "×1,5" */
export const multiplierLabel = (m: number) => `×${m.toLocaleString('hr')}`;

/** Multiplier the next correct answer would get after `streak` correct in a row. */
export const nextMultiplier = (streak: number) => comboMultiplier(streak + 1);

/** Seconds left in the run (display only; the server decides). */
export const secondsLeft = (startedAt: number, now: number) => Math.max(0, BRZA.seconds - (now - startedAt) / 1000);

/** The combo tiers as a sentence for the intro screen. */
export const comboRules = () =>
  [...BRZA.combo]
    .reverse()
    .map(([n, m]) => `${n} zaredom ${multiplierLabel(m)}`)
    .join(', ');
