-- Tragovi: how many clues the server has revealed for one serving of a question.
-- Points depend on this number, so it is kept on the server, not in the browser or the token.
create table public.clue_reveals (
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null references public.questions (id),
  served_at timestamptz not null,
  revealed smallint not null default 1 check (revealed between 1 and 4),
  primary key (user_id, question_id, served_at)
);
create index clue_reveals_question_id_idx on public.clue_reveals (question_id);

-- Server only: no access for the browser (anon, authenticated).
alter table public.clue_reveals enable row level security;
revoke all on public.clue_reveals from anon, authenticated;
grant select, insert, update, delete on public.clue_reveals to service_role;
