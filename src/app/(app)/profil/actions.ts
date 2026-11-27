'use server';

import { revalidatePath } from 'next/cache';
import { requireMember } from '@/lib/profile';
import { createAdminClient } from '@/lib/supabase/server';

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_BYTES = 2 * 1024 * 1024;

export async function uploadAvatar(form: FormData): Promise<{ error?: string }> {
  const { supabase, profile } = await requireMember();

  const file = form.get('avatar');
  if (!(file instanceof File) || !TYPES[file.type]) return { error: 'Odaberi sliku (JPG, PNG ili WebP).' };
  if (file.size > MAX_BYTES) return { error: 'Slika smije imati najviše 2 MB.' };

  const path = `${profile.id}/${Date.now()}.${TYPES[file.type]}`;
  const storage = createAdminClient().storage.from('avatars');
  const { error } = await storage.upload(path, file, { contentType: file.type });
  if (error) return { error: 'Učitavanje nije uspjelo. Pokušaj ponovno.' };

  const { data } = storage.getPublicUrl(path);
  const { error: updateError } = await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', profile.id);
  if (updateError) return { error: 'Spremanje nije uspjelo. Pokušaj ponovno.' };

  // Remove older uploads of this user so the bucket holds one picture per person.
  const { data: old } = await storage.list(profile.id);
  const stale = (old ?? []).map((f) => `${profile.id}/${f.name}`).filter((p) => p !== path);
  if (stale.length) await storage.remove(stale);

  revalidatePath('/', 'layout');
  return {};
}
