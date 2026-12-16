// Badges are awarded only here, on the server.
import { BADGES, type BadgeCode, type EarnedBadge } from './badges.data';
import { dayStreak, zagrebDate } from './game-rules';
import { createAdminClient } from './supabase/server';

export { BADGES, type BadgeCode, type EarnedBadge };

const info = (code: BadgeCode): EarnedBadge => {
  const b = BADGES.find((x) => x.code === code)!;
  return { code, title: b.title, text: b.text };
};

export async function ownedBadges(userId: string) {
  const { data } = await createAdminClient().from('user_badges').select('badge_code').eq('user_id', userId);
  return new Set((data ?? []).map((b) => b.badge_code as string));
}

/**
 * Checks every badge the user does not have yet and awards the earned ones. Returns the new ones.
 * Pass `owned` when it is already loaded.
 */
export async function checkBadges(userId: string, opts: { perfectChallenge?: boolean; owned?: Set<string> } = {}): Promise<EarnedBadge[]> {
  const db = createAdminClient();
  const have = opts.owned ?? (await ownedBadges(userId));
  const need = (c: BadgeCode) => !have.has(c);
  const earned: BadgeCode[] = [];

  const correctAnswers = async () => {
    if (!need('prvi-koraci') && !need('stotka')) return;
    const { count } = await db.from('attempts').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('is_correct', true).neq('mode', 'kartice');
    if ((count ?? 0) >= 10 && need('prvi-koraci')) earned.push('prvi-koraci');
    if ((count ?? 0) >= 100 && need('stotka')) earned.push('stotka');
  };

  const streak = async () => {
    if (!need('niz-7')) return;
    const since = new Date(Date.now() - 10 * 86_400_000).toISOString();
    const { data } = await db.from('attempts').select('created_at').eq('user_id', userId).gte('created_at', since);
    if (dayStreak(new Set((data ?? []).map((a) => zagrebDate(new Date(a.created_at)))), new Date()) >= 7) earned.push('niz-7');
  };

  const specialist = async () => {
    if (!need('specijalist')) return;
    const { data } = await db.from('category_stats').select('correct').eq('user_id', userId).gte('correct', 50).limit(1);
    if (data?.length) earned.push('specijalist');
  };

  const mistakeHunter = async () => {
    if (!need('lovac-na-greske')) return;
    // A question counts as cleared when it was answered wrong at least once and has left Moje greške.
    const { data } = await db.from('user_progress').select('times_seen, times_correct').eq('user_id', userId).eq('in_mistakes', false);
    if ((data ?? []).filter((p) => p.times_seen > p.times_correct).length >= 25) earned.push('lovac-na-greske');
  };

  const fastFingers = async () => {
    if (!need('brzi-prsti')) return;
    const { data } = await db.from('attempts').select('is_correct, response_ms').eq('user_id', userId).neq('mode', 'kartice').order('created_at', { ascending: false }).limit(10);
    if (data?.length === 10 && data.every((a) => a.is_correct && a.response_ms < 5000)) earned.push('brzi-prsti');
  };

  await Promise.all([correctAnswers(), streak(), specialist(), mistakeHunter(), fastFingers()]);
  if (opts.perfectChallenge && need('savrsen-izazov')) earned.push('savrsen-izazov');

  if (earned.length) {
    await db.from('user_badges').upsert(earned.map((badge_code) => ({ user_id: userId, badge_code })), { ignoreDuplicates: true });
  }
  return earned.map(info);
}

/** Gives "Pobjednik tjedna" to the number 1 of a closed week. Safe to call repeatedly. */
export async function awardWeekWinner(weekStartIso: string) {
  const db = createAdminClient();
  const { data } = await db
    .from('leaderboard_weekly')
    .select('user_id, points')
    .eq('week_start', weekStartIso)
    .order('points', { ascending: false })
    .order('total_ms', { ascending: true })
    .limit(1);
  const winner = data?.[0];
  if (winner && winner.points > 0) {
    await db.from('user_badges').upsert({ user_id: winner.user_id, badge_code: 'pobjednik-tjedna' }, { ignoreDuplicates: true });
  }
}

export async function userBadges(userId: string) {
  const { data } = await createAdminClient().from('user_badges').select('badge_code, earned_at').eq('user_id', userId);
  return new Map((data ?? []).map((b) => [b.badge_code as string, b.earned_at as string]));
}
