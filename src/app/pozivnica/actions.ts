'use server';

import { timingSafeEqual } from 'node:crypto';
import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/profile';
import { createAdminClient } from '@/lib/supabase/server';

export type InviteState = { error?: string };

export async function joinTeam(_prev: InviteState, form: FormData): Promise<InviteState> {
  const { profile } = await requireProfile();

  const given = Buffer.from(String(form.get('code') ?? '').trim().toUpperCase());
  const expected = Buffer.from((process.env.INVITE_CODE ?? '').trim().toUpperCase());
  if (!expected.length || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return { error: 'Taj kod ne postoji. Provjeri s ekipom.' };
  }

  const { error } = await createAdminClient().from('profiles').update({ is_member: true }).eq('id', profile.id);
  if (error) return { error: 'Nešto nije u redu. Pokušaj ponovno.' };

  redirect(profile.nickname ? '/' : '/dobrodoslica');
}
