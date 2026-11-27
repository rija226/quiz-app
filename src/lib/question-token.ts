import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Mode } from './game-rules';

/**
 * Signed proof that question `q` was served to user `u` in mode `m` at time `t` (ms), optionally inside weekly challenge `c`.
 * `p`: the answer proposed in Točno ili netočno. `r`: start of the Brza runda run (a run token itself has q = 'run').
 */
export type ServedToken = { u: string; q: string; m: Mode; t: number; c?: number; p?: string; r?: number };

const mac = (body: string) =>
  createHmac('sha256', process.env.QUESTION_TOKEN_SECRET!).update(body).digest('base64url');

export function signToken(payload: ServedToken) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${mac(body)}`;
}

export function verifyToken(token: string): ServedToken | null {
  const [body, sig] = String(token).split('.');
  if (!body || !sig) return null;
  const expected = Buffer.from(mac(body));
  const given = Buffer.from(sig);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString()) as ServedToken;
  } catch {
    return null;
  }
}
