import type { AnswerResult } from '@/lib/game';

export type Phase = 'loading' | 'idle' | 'locked' | 'revealed';
export type OptionState = 'default' | 'locked' | 'correct' | 'wrong' | 'disabled';

/** `correctOption` is the option that is right once revealed (the answer, or "Točno"/"Netočno"). */
export function optionState(option: string, chosen: string, phase: Phase, correctOption: string | undefined): OptionState {
  if (phase === 'locked') return option === chosen ? 'locked' : 'disabled';
  if (phase === 'revealed' && correctOption !== undefined) {
    if (option === correctOption) return 'correct';
    return option === chosen ? 'wrong' : 'disabled';
  }
  return 'default';
}

/** Točno ili netočno: which button was right, given the revealed answer. */
export const trueFalseCorrect = (proposal: string, result: AnswerResult | null) =>
  result ? (result.answer === proposal ? 'Točno' : 'Netočno') : undefined;

/** 75 -> "1:15" */
export const formatSeconds = (totalSeconds: number) =>
  `${Math.floor(totalSeconds / 60)}:${String(Math.floor(totalSeconds % 60)).padStart(2, '0')}`;

export function pointsLine(r: AnswerResult) {
  if (!r.correct) return '+0';
  if (r.repeatThisWeek) return 'Već bodovano ovaj tjedan';
  return r.bonus ? `+${r.base} točno · +${r.bonus} brzina` : `+${r.base} točno`;
}

/** Help text under the typed-answer field, before and after checking. */
export function typedHelp(result: AnswerResult | null, given: string, answerType: string) {
  if (result?.correct) return result.typo ? 'Prihvaćeno, mali tipfeler.' : 'Prihvaćeno.';
  if (result) return given ? 'Nije to. Ide u Moje greške.' : 'Bez brige, ide u Moje greške.';
  return answerType === 'person' ? 'Dovoljno je prezime. Kvačice nisu obavezne.' : 'Kvačice nisu obavezne.';
}

const PHASE_BEAM = { loading: 'idle', idle: 'idle', locked: 'locked', revealed: 'idle' } as const;

/** Spotlight color for the current phase. */
export const beamFor = (phase: Phase, result: { correct: boolean } | null) =>
  phase === 'revealed' && result ? (result.correct ? 'correct' : 'wrong') : PHASE_BEAM[phase];

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
