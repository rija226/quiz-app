-- Initial schema: profiles, questions, progress, attempts, weekly challenge, badges, leaderboard views, avatars bucket.
-- Paste into the Supabase SQL editor and run once.
-- Server code writes progress/attempts/runs/badges/questions with the service role; browsers never write them.

create schema if not exists private;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text check (char_length(nickname) between 1 and 16),
  avatar_url text,
  avatar_color text not null default '#F7C548',
  is_member boolean not null default false,
  focus_categories text[] not null default '{}',
  created_at timestamptz not null default now()
);
create unique index profiles_nickname_key on public.profiles (lower(nickname));

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, avatar_url) values (new.id, new.raw_user_meta_data ->> 'avatar_url');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_member from public.profiles p where p.id = (select auth.uid())), false)
$$;
revoke execute on function private.is_member() from public, anon;
grant execute on function private.is_member() to authenticated;

-- ---------------------------------------------------------------- questions (server-only, no browser access)
create table public.question_groups (
  id text primary key,
  type text not null,
  data jsonb not null,
  archived boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.questions (
  id text primary key,
  group_id text references public.question_groups (id),
  origin text not null check (origin in ('photo', 'generated')),
  format text not null,
  category text not null,
  answer_type text not null,
  difficulty smallint not null check (difficulty between 1 and 3),
  seen_on date[] not null default '{}',
  team_got_wrong boolean not null default false,
  data jsonb not null,
  archived boolean not null default false,
  updated_at timestamptz not null default now()
);
create index questions_group_id_idx on public.questions (group_id);
create index questions_category_idx on public.questions (category) where not archived;

-- ---------------------------------------------------------------- weekly challenge
create table public.weekly_challenges (
  id bigint generated always as identity primary key,
  week_start timestamptz not null unique,
  question_ids text[] not null,
  created_at timestamptz not null default now()
);

create table public.challenge_runs (
  user_id uuid not null references public.profiles (id) on delete cascade,
  challenge_id bigint not null references public.weekly_challenges (id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  score int not null default 0,
  primary key (user_id, challenge_id)
);
create index challenge_runs_challenge_id_idx on public.challenge_runs (challenge_id);

-- ---------------------------------------------------------------- progress and attempts
create table public.user_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null references public.questions (id),
  box smallint not null default 1 check (box between 1 and 5),
  due_at timestamptz not null default now(),
  correct_streak int not null default 0,
  times_seen int not null default 0,
  times_correct int not null default 0,
  in_mistakes boolean not null default false,
  last_answered_at timestamptz,
  primary key (user_id, question_id)
);
create index user_progress_due_idx on public.user_progress (user_id, due_at);
create index user_progress_question_id_idx on public.user_progress (question_id);

create table public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null references public.questions (id),
  mode text not null,
  given_answer text,
  is_correct boolean not null,
  response_ms int not null check (response_ms >= 0),
  points int not null default 0 check (points >= 0),
  week_start timestamptz not null,
  challenge_id bigint references public.weekly_challenges (id),
  created_at timestamptz not null default now()
);
create index attempts_user_week_idx on public.attempts (user_id, week_start);
create index attempts_week_idx on public.attempts (week_start);
create index attempts_question_id_idx on public.attempts (question_id);
create index attempts_challenge_id_idx on public.attempts (challenge_id);
-- Outside the challenge a question scores at most once per user per week.
create unique index attempts_scored_once_per_week on public.attempts (user_id, question_id, week_start)
  where points > 0 and challenge_id is null;

create table public.user_badges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  badge_code text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_code)
);

-- ---------------------------------------------------------------- privileges and RLS
alter table public.profiles enable row level security;
alter table public.question_groups enable row level security;
alter table public.questions enable row level security;
alter table public.weekly_challenges enable row level security;
alter table public.challenge_runs enable row level security;
alter table public.user_progress enable row level security;
alter table public.attempts enable row level security;
alter table public.user_badges enable row level security;

revoke all on public.profiles, public.question_groups, public.questions, public.weekly_challenges,
  public.challenge_runs, public.user_progress, public.attempts, public.user_badges from anon, authenticated;
grant select on public.profiles, public.weekly_challenges, public.challenge_runs,
  public.user_progress, public.attempts, public.user_badges to authenticated;
-- Users may edit only these columns of their own profile; is_member is set by the server after the invite code.
grant update (nickname, avatar_url, avatar_color) on public.profiles to authenticated;

create policy "own profile, or members see members" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (is_member and (select private.is_member())));
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own progress" on public.user_progress for select to authenticated
  using (user_id = (select auth.uid()));
create policy "own attempts" on public.attempts for select to authenticated
  using (user_id = (select auth.uid()));

create policy "members see challenges" on public.weekly_challenges for select to authenticated
  using ((select private.is_member()));
create policy "members see challenge scores" on public.challenge_runs for select to authenticated
  using ((select private.is_member()));
create policy "members see badges" on public.user_badges for select to authenticated
  using ((select private.is_member()));

-- ---------------------------------------------------------------- aggregates (read by server code only)
create view public.leaderboard_weekly with (security_invoker = true) as
select a.week_start, a.user_id, p.nickname, p.avatar_url, p.avatar_color,
  sum(a.points)::int as points,
  (count(*) filter (where a.is_correct))::int as correct,
  sum(a.response_ms)::bigint as total_ms
from public.attempts a
join public.profiles p on p.id = a.user_id
where a.mode <> 'kartice' and p.is_member
group by a.week_start, a.user_id, p.nickname, p.avatar_url, p.avatar_color;

create view public.leaderboard_all_time with (security_invoker = true) as
select user_id, nickname, avatar_url, avatar_color,
  sum(points)::int as points, sum(correct)::int as correct, sum(total_ms)::bigint as total_ms
from public.leaderboard_weekly
group by user_id, nickname, avatar_url, avatar_color;

create view public.category_stats with (security_invoker = true) as
select a.user_id, q.category,
  count(*)::int as answers,
  (count(*) filter (where a.is_correct))::int as correct
from public.attempts a
join public.questions q on q.id = a.question_id
where a.mode <> 'kartice'
group by a.user_id, q.category;

revoke all on public.leaderboard_weekly, public.leaderboard_all_time, public.category_stats from anon, authenticated;

-- ---------------------------------------------------------------- avatars bucket (uploads go through server code)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);
