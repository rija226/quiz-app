import { GODINE } from '@/lib/game-rules';

/** The flat id list from the server, cut into boards of 5. */
export const timelinesOf = (ids: string[]) =>
  Array.from({ length: Math.floor(ids.length / GODINE.boardSize) }, (_, i) => ids.slice(i * GODINE.boardSize, (i + 1) * GODINE.boardSize));

/** Moves `id` one place up (-1) or down (+1); stays put at the ends. */
export function move(order: string[], id: string, delta: -1 | 1) {
  const i = order.indexOf(id);
  const j = i + delta;
  if (i === -1 || j < 0 || j >= order.length) return order;
  const next = [...order];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
