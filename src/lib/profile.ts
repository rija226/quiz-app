import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type Profile = {
  id: string;
  nickname: string | null;
  avatar_url: string | null;
  avatar_color: string;
  is_member: boolean;
  focus_categories: string[];
  created_at: string;
};

/** Signed-in user's profile; redirects to /prijava when there is no valid session. */
export async function requireProfile() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect('/prijava');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, nickname, avatar_url, avatar_color, is_member, focus_categories, created_at')
    .eq('id', userId)
    .single<Profile>();
  if (!profile) redirect('/prijava');

  return { supabase, profile };
}

/** Same as requireProfile, but also requires the invite code and a nickname. */
export async function requireMember() {
  const ctx = await requireProfile();
  if (!ctx.profile.is_member) redirect('/pozivnica');
  if (!ctx.profile.nickname) redirect('/dobrodoslica');
  return ctx;
}
