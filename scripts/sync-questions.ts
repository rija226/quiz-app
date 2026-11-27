// Upserts verified questions from data/questions.json into Supabase.
// Questions that are no longer verified (or were removed) are deleted, or archived if anyone has answered them.
// Run: npm run sync
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

type Group = { id: string; type: string };
type Question = {
  id: string;
  groupId?: string;
  origin: string;
  format: string;
  category: string;
  answerType: string;
  difficulty: number;
  seenOn: string[];
  teamGotWrong?: boolean;
  verification: { status: string };
};

const { groups, questions } = JSON.parse(readFileSync('data/questions.json', 'utf8')) as {
  groups: Group[];
  questions: Question[];
};

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});

const must = <T>({ data, error }: { data: T | null; error: unknown }): T => {
  if (error) throw error;
  return data as T;
};

const verified = questions.filter((q) => q.verification.status === 'verified');
const groupIds = new Set(verified.map((q) => q.groupId).filter(Boolean));
const now = new Date().toISOString();

must(
  await db.from('question_groups').upsert(
    groups.filter((g) => groupIds.has(g.id)).map((g) => ({ id: g.id, type: g.type, data: g, archived: false, updated_at: now })),
  ),
);

must(
  await db.from('questions').upsert(
    verified.map((q) => ({
      id: q.id,
      group_id: q.groupId ?? null,
      origin: q.origin,
      format: q.format,
      category: q.category,
      answer_type: q.answerType,
      difficulty: q.difficulty,
      seen_on: q.seenOn,
      team_got_wrong: Boolean(q.teamGotWrong),
      data: q,
      archived: false,
      updated_at: now,
    })),
  ),
);

const keep = new Set(verified.map((q) => q.id));
const stale = must(await db.from('questions').select('id').eq('archived', false))
  .map((r: { id: string }) => r.id)
  .filter((id: string) => !keep.has(id));

let archived = 0;
let deleted = 0;
if (stale.length) {
  const answered = new Set(
    must(await db.from('attempts').select('question_id').in('question_id', stale)).map((r: { question_id: string }) => r.question_id),
  );
  const toArchive = stale.filter((id: string) => answered.has(id));
  const toDelete = stale.filter((id: string) => !answered.has(id));
  if (toArchive.length) must(await db.from('questions').update({ archived: true }).in('id', toArchive));
  if (toDelete.length) {
    must(await db.from('user_progress').delete().in('question_id', toDelete));
    must(await db.from('questions').delete().in('id', toDelete));
  }
  archived = toArchive.length;
  deleted = toDelete.length;
}

console.log(`synced ${verified.length} verified questions, ${groupIds.size} groups; archived ${archived}, deleted ${deleted}; skipped ${questions.length - verified.length} unverified`);
