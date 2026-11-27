// Category stats, coverage and focus-category recommendations (Pokrivenost tima). Server only.
import { categories } from '@/styles/theme';
import { TEAM } from './game-rules';
import { createAdminClient } from './supabase/server';

export const CATEGORY_LABELS: string[] = Object.values(categories).map((c) => c.label);

export type Member = { id: string; nickname: string; avatar_url: string | null; avatar_color: string; focus_categories: string[] };
export type Cell = { answers: number; correct: number };

/** Accuracy 0..1 once a member has enough answers in a category, otherwise undefined. */
export const accuracy = (cell: Cell | undefined) => (cell && cell.answers >= TEAM.minAnswers ? cell.correct / cell.answers : undefined);

/**
 * Each member gets 2 to 3 focus categories. Uncovered categories (nobody at 70 %+) go first, in order of how often
 * the real quiz asks them, to the best member who still has room. Then everyone is topped up to 2.
 */
export function recommendFocus(memberIds: string[], acc: (member: string, category: string) => number | undefined, byFrequency: string[]) {
  const focus: Record<string, string[]> = Object.fromEntries(memberIds.map((id) => [id, []]));
  const score = (id: string, cat: string) => acc(id, cat) ?? -1;
  const covered = (cat: string) => memberIds.some((id) => score(id, cat) >= TEAM.coveredAt);
  const owners = (cat: string) => memberIds.filter((id) => focus[id].includes(cat)).length;

  for (const cat of byFrequency.filter((c) => !covered(c))) {
    const pool = memberIds.filter((id) => focus[id].length < TEAM.maxFocus);
    if (!pool.length) break;
    pool.sort((a, b) => score(b, cat) - score(a, cat) || focus[a].length - focus[b].length);
    focus[pool[0]].push(cat);
  }

  for (const id of memberIds) {
    const options = byFrequency
      .filter((c) => !focus[id].includes(c))
      .sort((a, b) => owners(a) - owners(b) || score(id, b) - score(id, a) || byFrequency.indexOf(a) - byFrequency.indexOf(b));
    while (focus[id].length < TEAM.minFocus && options.length) focus[id].push(options.shift()!);
  }
  return focus;
}

export async function loadTeam() {
  const db = createAdminClient();
  const [{ data: members }, { data: stats }, { data: photo }] = await Promise.all([
    db.from('profiles').select('id, nickname, avatar_url, avatar_color, focus_categories').eq('is_member', true).not('nickname', 'is', null).order('created_at'),
    db.from('category_stats').select('user_id, category, answers, correct'),
    db.from('questions').select('category').eq('origin', 'photo'),
  ]);
  const cells = new Map<string, Cell>();
  for (const s of stats ?? []) cells.set(`${s.user_id}|${s.category}`, { answers: s.answers, correct: s.correct });

  const freq = new Map(CATEGORY_LABELS.map((c) => [c, 0]));
  for (const q of photo ?? []) freq.set(q.category, (freq.get(q.category) ?? 0) + 1);
  const byFrequency = [...CATEGORY_LABELS].sort((a, b) => freq.get(b)! - freq.get(a)!);

  return {
    members: (members ?? []) as Member[],
    cell: (member: string, category: string) => cells.get(`${member}|${category}`),
    byFrequency,
    frequency: freq,
  };
}

/** The user's own focus categories with their accuracy (null until 10 answers). */
export async function myFocus(userId: string, focus: string[]) {
  if (!focus.length) return [];
  const { data } = await createAdminClient().from('category_stats').select('category, answers, correct').eq('user_id', userId).in('category', focus);
  return focus.map((category) => {
    const s = data?.find((d) => d.category === category);
    const a = accuracy(s);
    return { category, answers: s?.answers ?? 0, percent: a === undefined ? null : Math.round(a * 100) };
  });
}

/** Heatmap data: categories (most frequent first) x members, accuracy in % or null below the answer threshold. */
export async function teamMatrix() {
  const team = await loadTeam();
  const rows = team.byFrequency.map((category) => {
    const values = team.members.map((m) => {
      const a = accuracy(team.cell(m.id, category));
      return a === undefined ? null : Math.round(a * 100);
    });
    const best = Math.max(-1, ...values.map((v) => v ?? -1));
    return {
      category,
      values,
      best: values.map((v) => v !== null && v === best),
      covered: values.some((v) => v !== null && v >= TEAM.coveredAt * 100),
      frequency: team.frequency.get(category) ?? 0,
    };
  });
  return { members: team.members, rows };
}

/** Recomputes and stores focus categories for all members (run when a week closes). */
export async function recalcFocus() {
  const team = await loadTeam();
  const focus = recommendFocus(
    team.members.map((m) => m.id),
    (m, c) => accuracy(team.cell(m, c)),
    team.byFrequency,
  );
  const db = createAdminClient();
  await Promise.all(Object.entries(focus).map(([id, cats]) => db.from('profiles').update({ focus_categories: cats }).eq('id', id)));
  return focus;
}
