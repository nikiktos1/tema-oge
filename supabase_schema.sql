-- SQL скрипт для настройки базы данных Supabase (ОГЭ Плюс: Физика и Математика)

-- 1. Таблица пользователей (профили)
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  name text,
  avatar text default '🎓',
  xp integer default 0,
  streak_count integer default 1,
  level integer default 1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Таблица тем ОГЭ
create table if not exists public.topics (
  id text primary key,
  subject text not null, -- 'math' or 'physics'
  task_number integer not null,
  title text not null,
  theory_markdown text not null
);

-- 3. Таблица задач
create table if not exists public.tasks (
  id text primary key,
  topic_id text references public.topics(id) on delete cascade not null,
  question_text text not null,
  correct_answer text not null,
  hints text[] default '{}',
  solution_text text not null,
  difficulty text default 'easy' -- 'easy', 'medium', 'hard'
);

-- 4. Таблица решений пользователей
create table if not exists public.user_solutions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  task_id text references public.tasks(id) on delete cascade not null,
  user_answer text not null,
  is_correct boolean not null,
  solved_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Включение Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.topics enable row level security;
alter table public.tasks enable row level security;
alter table public.user_solutions enable row level security;

-- Политики безопасности (публичное чтение теории и задач, приватное для решений)
create policy "Allow public read access to topics" on public.topics for select using (true);
create policy "Allow public read access to tasks" on public.tasks for select using (true);

create policy "Users can view their own profile" on public.users for select using (auth.uid() = id);
create policy "Users can update their own profile" on public.users for update using (auth.uid() = id);

create policy "Users can view their own solutions" on public.user_solutions for select using (auth.uid() = user_id);
create policy "Users can insert their own solutions" on public.user_solutions for insert with check (auth.uid() = user_id);
