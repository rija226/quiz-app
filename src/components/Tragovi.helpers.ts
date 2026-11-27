import { clueMultiplier } from '@/lib/game-rules';

/** 1.5 -> "×1,5" */
export const times = (m: number) => `×${m.toLocaleString('hr')}`;

/** What a correct answer is worth right now, e.g. "Točan odgovor sada vrijedi ×2". */
export const worthNow = (revealed: number) => `Točan odgovor sada vrijedi ${times(clueMultiplier(revealed))}`;

/** Label for the next-clue button: "Sljedeći trag (×1,5)" or, after the third clue, "Pokaži pitanje (×0,5)". */
export const nextLabel = (revealed: number) => `${revealed >= 3 ? 'Pokaži pitanje' : 'Sljedeći trag'} (${times(clueMultiplier(revealed + 1))})`;

/** "nakon 1 traga", "nakon 2 traga", "nakon 3 traga", "uz pitanje" */
export const usedLabel = (revealed: number) => (revealed > 3 ? 'uz pitanje' : `nakon ${revealed} traga`);
