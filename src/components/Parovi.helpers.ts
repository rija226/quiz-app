import type { BoardPair } from '@/lib/game';
import { PAROVI } from '@/lib/game-rules';

export type RowState = 'idle' | 'selected' | 'correct' | 'wrong';

/** Look of a prompt row: checked result first, then whether it is the one being paired. */
export const rowState = (id: string, selected: string | undefined, result: BoardPair | undefined): RowState =>
  result ? (result.result.correct ? 'correct' : 'wrong') : id === selected ? 'selected' : 'idle';

/** prompt id -> chosen answer */
export type Pairs = Record<string, string>;

/** The flat id list from the server, cut into boards. */
export const boardsOf = (ids: string[]) =>
  Array.from({ length: Math.floor(ids.length / PAROVI.boardSize) }, (_, i) => ids.slice(i * PAROVI.boardSize, (i + 1) * PAROVI.boardSize));

/** Pairs `answer` with `promptId`; an answer can belong to one prompt only, so it leaves any other. */
export function assign(pairs: Pairs, promptId: string, answer: string): Pairs {
  const next = Object.fromEntries(Object.entries(pairs).filter(([, a]) => a !== answer));
  next[promptId] = answer;
  return next;
}

export function unassign(pairs: Pairs, promptId: string): Pairs {
  const { [promptId]: _removed, ...rest } = pairs;
  return rest;
}

/** First prompt without an answer, starting after `from` and wrapping around. */
export function nextEmpty(promptIds: string[], pairs: Pairs, from?: string) {
  const start = from ? promptIds.indexOf(from) + 1 : 0;
  const order = [...promptIds.slice(start), ...promptIds.slice(0, start)];
  return order.find((id) => !pairs[id]);
}

/** Number (1-4) of the prompt an answer is paired with, for the chip label. */
export const pairedWith = (promptIds: string[], pairs: Pairs, answer: string) => {
  const i = promptIds.findIndex((id) => pairs[id] === answer);
  return i === -1 ? undefined : i + 1;
};
