'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type AuthState = { error?: string; info?: string };

export async function emailAuth(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const register = form.get('mode') === 'registracija';

  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'Upiši ispravnu e-poštu.' };
  if (password.length < 8) return { error: 'Lozinka mora imati najmanje 8 znakova.' };

  const supabase = await createClient();

  if (register) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error?.code === 'user_already_exists') return { error: 'Račun s tom e-poštom već postoji. Prijavi se.' };
    if (error) return { error: 'Registracija nije uspjela. Pokušaj ponovno.' };
    if (!data.session) return { error: 'Registracija traži potvrdu e-pošte, a ona je isključena. Javi se ekipi.' };
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: 'Pogrešna e-pošta ili lozinka.' };
  }

  redirect('/');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/prijava');
}
