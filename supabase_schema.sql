-- ОГЭ Плюс: единая схема Supabase (выполните один раз в SQL Editor)
-- Идемпотентна: можно повторно выполнять после обновлений.

-- 1. Профили пользователей
create table if not exists public.users (
  id uuid primary key references auth.users on delete cascade,
  email text unique,
  name text default 'Ученик ОГЭ',
  avatar text default '🎓',
  xp integer not null default 0,
  streak_count integer not null default 0,
  level integer not null default 1,
  daily_goal integer not null default 10,
  daily_count integer not null default 0,
  last_activity_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users add column if not exists email text unique;
alter table public.users add column if not exists avatar text default '🎓';
alter table public.users add column if not exists daily_goal integer not null default 10;
alter table public.users add column if not exists daily_count integer not null default 0;
alter table public.users add column if not exists last_activity_date date;
alter table public.users add column if not exists updated_at timestamptz not null default now();

-- Совместимость со старой схемой, где профиль назывался profiles
do $$
begin
  if to_regclass('public.profiles') is not null then
    insert into public.users (id, email, name, avatar, xp, streak_count, level)
    select p.id, p.email, p.name, p.avatar, coalesce(p.xp, 0),
           coalesce(p.streak_count, 0), coalesce(p.level, 1)
    from public.profiles p
    on conflict (id) do nothing;
  end if;
end $$;

-- 2. Темы ОГЭ
create table if not exists public.topics (
  id text primary key,
  subject text not null check (subject in ('math', 'physics')),
  task_number integer not null,
  title text not null,
  theory_markdown text not null,
  worked_example jsonb
);

alter table public.topics add column if not exists worked_example jsonb;

-- 3. Задачи
create table if not exists public.tasks (
  id text primary key,
  topic_id text not null references public.topics(id) on delete cascade,
  question_text text not null,
  correct_answer text not null,
  accepted_answers text[] not null default '{}',
  formula text,
  hints text[] not null default '{}',
  solution_text text not null,
  difficulty text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  points integer not null default 1
);

alter table public.tasks add column if not exists accepted_answers text[] not null default '{}';
alter table public.tasks add column if not exists formula text;
alter table public.tasks add column if not exists points integer not null default 1;

-- 4. Решения пользователей
create table if not exists public.user_solutions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  task_id text not null references public.tasks(id) on delete cascade,
  user_answer text not null,
  is_correct boolean not null,
  solved_at timestamptz not null default now(),
  attempts integer not null default 1,
  correct_attempts integer not null default 0,
  unique (user_id, task_id)
);

alter table public.user_solutions add column if not exists attempts integer not null default 1;
alter table public.user_solutions add column if not exists correct_attempts integer not null default 0;

create index if not exists user_solutions_user_id_idx on public.user_solutions (user_id);
create index if not exists user_solutions_solved_at_idx on public.user_solutions (user_id, solved_at desc);

-- 5. Закладки
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  task_id text not null references public.tasks(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, task_id)
);

create index if not exists bookmarks_user_id_idx on public.bookmarks (user_id);

-- Row Level Security
alter table public.users enable row level security;
alter table public.topics enable row level security;
alter table public.tasks enable row level security;
alter table public.user_solutions enable row level security;
alter table public.bookmarks enable row level security;

do $$
declare
  p record;
begin
  for p in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('users', 'topics', 'tasks', 'user_solutions', 'bookmarks')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- Теория и задачи доступны всем (в том числе неавторизованным)
create policy "topics are readable by everyone" on public.topics
  for select using (true);
create policy "tasks are readable by everyone" on public.tasks
  for select using (true);

-- Профиль и пользовательские данные доступны только владельцу
create policy "users read own profile" on public.users
  for select using (auth.uid() = id);
create policy "users insert own profile" on public.users
  for insert with check (auth.uid() = id);
create policy "users update own profile" on public.users
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "users read own solutions" on public.user_solutions
  for select using (auth.uid() = user_id);
create policy "users insert own solutions" on public.user_solutions
  for insert with check (auth.uid() = user_id);
create policy "users update own solutions" on public.user_solutions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users read own bookmarks" on public.bookmarks
  for select using (auth.uid() = user_id);
create policy "users insert own bookmarks" on public.bookmarks
  for insert with check (auth.uid() = user_id);
create policy "users delete own bookmarks" on public.bookmarks
  for delete using (auth.uid() = user_id);

-- Автоматическое создание профиля при регистрации
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, name)
  values (new.id, new.email, coalesce(split_part(new.email, '@', 1), 'Ученик ОГЭ'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Атомарная запись решения: ответ + XP + стрик + дневная норма
create or replace function public.submit_solution(
  p_task_id text,
  p_user_answer text,
  p_is_correct boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_today date := (now() at time zone 'UTC')::date;
  v_was_correct boolean;
  v_streak integer;
  v_xp integer;
  v_last_activity date;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.users (id, email)
  select v_user_id, (select email from auth.users where id = v_user_id)
  on conflict (id) do nothing;

  select is_correct into v_was_correct
  from public.user_solutions
  where user_id = v_user_id and task_id = p_task_id;

  insert into public.user_solutions as us (
    user_id, task_id, user_answer, is_correct, solved_at, attempts, correct_attempts
  )
  values (
    v_user_id, p_task_id, p_user_answer, p_is_correct, now(),
    1, case when p_is_correct then 1 else 0 end
  )
  on conflict (user_id, task_id) do update
    set user_answer = excluded.user_answer,
        is_correct = us.is_correct or excluded.is_correct,
        solved_at = excluded.solved_at,
        attempts = us.attempts + 1,
        correct_attempts = us.correct_attempts + excluded.correct_attempts;

  select xp, streak_count, last_activity_date into v_xp, v_streak, v_last_activity
  from public.users where id = v_user_id;

  if p_is_correct and not coalesce(v_was_correct, false) then
    v_xp := v_xp + 25;
  end if;

  -- Серия увеличивается только при первой активности в новом дне
  if v_last_activity is null or v_last_activity < v_today then
    if v_last_activity = v_today - 1 and coalesce(v_streak, 0) > 0 then
      v_streak := v_streak + 1;
    else
      v_streak := 1;
    end if;
  end if;

  update public.users
  set xp = v_xp,
      level = floor(v_xp / 100)::integer + 1,
      streak_count = v_streak,
      daily_count = (
        select count(distinct task_id) from public.user_solutions
        where user_id = v_user_id and solved_at::date = v_today
      ),
      last_activity_date = v_today,
      updated_at = now()
  where id = v_user_id;
end;
$$;

grant execute on function public.submit_solution(text, text, boolean) to authenticated;
grant select, insert, update on public.users to authenticated;
grant select on public.topics, public.tasks to anon, authenticated;
grant select, insert, update on public.user_solutions to authenticated;
grant select, insert, delete on public.bookmarks to authenticated;
