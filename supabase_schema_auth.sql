-- Скрипт настройки таблиц Supabase со всеми связями

-- 1. Удаление старых таблиц (если нужно обновить структуру)
drop table if exists public.user_solutions cascade;
drop table if exists public.profiles cascade;
drop table if exists public.tasks cascade;
drop table if exists public.topics cascade;

-- 2. Таблица профилей
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  name text default 'Ученик ОГЭ',
  avatar text default '🎓',
  xp integer default 0,
  streak_count integer default 1,
  level integer default 1,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Таблица тем
create table public.topics (
  id text primary key,
  subject text not null,
  task_number integer not null,
  title text not null,
  theory_markdown text not null
);

-- 4. Таблица задач
create table public.tasks (
  id text primary key,
  topic_id text references public.topics(id) on delete cascade not null,
  question_text text not null,
  correct_answer text not null,
  hints text[] default '{}',
  solution_text text not null,
  difficulty text default 'easy'
);

-- 5. Таблица решений
create table public.user_solutions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  task_id text references public.tasks(id) on delete cascade not null,
  user_answer text not null,
  is_correct boolean not null,
  solved_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, task_id)
);

-- RLS
alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.tasks enable row level security;
alter table public.user_solutions enable row level security;

create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update their own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert their own profile" on public.profiles for insert with check (auth.uid() = id);

create policy "Allow public read access to topics" on public.topics for select using (true);
create policy "Allow public read access to tasks" on public.tasks for select using (true);

create policy "Users can view their own solutions" on public.user_solutions for select using (auth.uid() = user_id);
create policy "Users can insert/update their own solutions" on public.user_solutions for insert with check (auth.uid() = user_id);
create policy "Users can update their own solutions" on public.user_solutions for update using (auth.uid() = user_id);

-- Автосоздание профиля при регистрации
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
