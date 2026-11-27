import type { AnswerResult } from '@/lib/game';

export type Answered = { question: string; category: string; given: string; result: AnswerResult };

export function summarize(history: Answered[]) {
  let run = 0;
  let longest = 0;
  for (const h of history) {
    run = h.result.correct ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return {
    correct: history.filter((h) => h.result.correct).length,
    points: history.reduce((s, h) => s + h.result.points, 0),
    bonus: history.reduce((s, h) => s + h.result.bonus, 0),
    longest,
    mistakes: history.filter((h) => !h.result.correct),
  };
}
