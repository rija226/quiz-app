'use server';

import * as game from '@/lib/game';
import { isMode } from '@/lib/game-rules';
import { requireMember } from '@/lib/profile';

export async function serveQuestion(id: string, mode: string, runToken?: string) {
  const { profile } = await requireMember();
  if (!isMode(mode)) throw new Error('Unknown mode');
  const run = mode === 'brza' ? game.runStart(profile.id, String(runToken)) : undefined;
  return game.serveQuestion(profile.id, String(id), mode, undefined, run);
}

/** Starts a Brza runda; the returned token goes with every question of the run. */
export async function startRun() {
  const { profile } = await requireMember();
  return game.startRun(profile.id);
}

/** Next question of the weekly challenge, chosen by the server (null when finished). */
export async function serveChallengeQuestion() {
  const { profile } = await requireMember();
  return game.serveChallengeQuestion(profile.id);
}

export async function submitAnswer(token: string, given: string) {
  const { profile } = await requireMember();
  return game.submitAnswer(profile.id, String(token), String(given ?? ''));
}

export async function serveBoard(ids: string[]) {
  const { profile } = await requireMember();
  return game.serveBoard(profile.id, (Array.isArray(ids) ? ids : []).map(String));
}

export async function submitBoard(token: string, pairs: Record<string, string>) {
  const { profile } = await requireMember();
  const clean = Object.fromEntries(Object.entries(pairs ?? {}).map(([k, v]) => [String(k), String(v)]));
  return game.submitBoard(profile.id, String(token), clean);
}

export async function serveTimeline(ids: string[]) {
  const { profile } = await requireMember();
  return game.serveTimeline(profile.id, (Array.isArray(ids) ? ids : []).map(String));
}

export async function submitTimeline(token: string, order: string[]) {
  const { profile } = await requireMember();
  return game.submitTimeline(profile.id, String(token), (Array.isArray(order) ? order : []).map(String));
}

export async function nextClue(token: string) {
  const { profile } = await requireMember();
  return game.nextClue(profile.id, String(token));
}

export async function flipCard(token: string) {
  const { profile } = await requireMember();
  return game.flipCard(profile.id, String(token));
}

export async function gradeCard(token: string, knew: boolean) {
  const { profile } = await requireMember();
  return game.gradeCard(profile.id, String(token), Boolean(knew));
}
