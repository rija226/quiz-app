'use server';

import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/profile';
import { colors } from '@/styles/theme';

export type NicknameState = { error?: string };

export async function saveNickname(_prev: NicknameState, form: FormData): Promise<NicknameState> {
  const { supabase, profile } = await requireProfile();
  if (!profile.is_member) redirect('/pozivnica');

  const nickname = String(form.get('nickname') ?? '').trim().replace(/\s+/g, ' ');
  const color = String(form.get('color') ?? '');
  if (nickname.length < 1 || nickname.length > 16) return { error: 'Nadimak mora imati od 1 do 16 znakova.' };
  if (!(colors.avatar as readonly string[]).includes(color)) return { error: 'Odaberi boju avatara.' };

  const { error } = await supabase.from('profiles').update({ nickname, avatar_color: color }).eq('id', profile.id);
  if (error?.code === '23505') return { error: 'Taj nadimak je zauzet.' };
  if (error) return { error: 'Spremanje nije uspjelo. Pokušaj ponovno.' };

  redirect('/');
}
