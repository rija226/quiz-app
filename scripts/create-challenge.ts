// Creates the weekly challenge for the current week (Wednesday 18:00 to Wednesday 18:00, Zagreb).
// Creating it also closes the previous week: awards "Pobjednik tjedna" and recomputes focus categories.
// Safe to run again: an existing challenge is kept. Run: npm run challenge
import { getOrCreateChallenge } from '../src/lib/challenge';
import { isoWeek } from '../src/lib/game-rules';
import { createAdminClient } from '../src/lib/supabase/server';

const ch = await getOrCreateChallenge();
const { data } = await createAdminClient().from('questions').select('id, category, origin, seen_on').in('id', ch.question_ids);
const byCategory: Record<string, number> = {};
for (const q of data ?? []) byCategory[q.category] = (byCategory[q.category] ?? 0) + 1;

console.log(`Challenge #${ch.id}, ${isoWeek(new Date(ch.week_start))}. tjedan (from ${ch.week_start}), ${ch.question_ids.length} questions`);
console.log('by category:', byCategory);
const latest = (data ?? []).flatMap((q) => q.seen_on).sort().at(-1);
console.log('from latest quiz night', latest, ':', (data ?? []).filter((q) => q.seen_on.includes(latest)).length);
console.log('generated:', (data ?? []).filter((q) => q.origin === 'generated').length);
