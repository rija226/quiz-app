// Renders every member page as a throwaway test user (created and deleted). Needs `npx next start -p 3123` running,
// or SMOKE_BASE set to a deployed URL. Run: npm run smoke
import { createServerClient } from '@supabase/ssr';
import { createAdminClient } from '../src/lib/supabase/server';

const BASE = process.env.SMOKE_BASE ?? 'http://localhost:3123';
const db = createAdminClient();
const email = `smoke-${Date.now()}@example.com`;
const password = 'smoke-password-123';
const { data: created } = await db.auth.admin.createUser({ email, password, email_confirm: true });
const uid = created.user!.id;
let failed = 0;
try {
  await db.from('profiles').update({ is_member: true, nickname: `Smoke${Date.now() % 100000}` }).eq('id', uid);

  const jar = new Map<string, string>();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (c) => c.forEach(({ name, value }) => jar.set(name, value)) },
  });
  await supabase.auth.signInWithPassword({ email, password });
  const cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');

  for (const path of ['/', '/igraj', '/igraj/ponudeni', '/igraj/upisi', '/igraj/kartice', '/igraj/greske', '/igraj/tocno', '/igraj/brza', '/igraj/parovi', '/igraj/godine', '/igraj/procjena', '/igraj/tragovi','/ljestvica', '/ljestvica?razdoblje=ukupna', '/profil', '/postavke', '/dobrodoslica', '/izazov', '/izazov/igraj', '/tim']) {
    const res = await fetch(BASE + path, { headers: { cookie }, redirect: 'manual' });
    const html = await res.text();
    const bad = res.status !== 200 || /Application error|Runtime Error|digest/i.test(html);
    if (bad) failed++;
    console.log(bad ? 'FAIL' : 'ok  ', res.status, path, bad ? html.slice(0, 300).replace(/\s+/g, ' ') : '');
  }
} finally {
  await db.auth.admin.deleteUser(uid);
}
process.exit(failed ? 1 : 0);
