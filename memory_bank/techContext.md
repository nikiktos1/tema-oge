# Tech Context — ОГЭ Плюс

## Стек

| Компонент       | Технология / версия                          |
|-----------------|----------------------------------------------|
| Framework       | Next.js 16.5.2 (App Router)                  |
| UI-рантайм      | React 19.3.1                                 |
| Язык            | TypeScript 5                                 |
| Стили           | Tailwind CSS 4.3.3 через `@tailwindcss/turbopack` |
| Сборщик         | Turbopack (`next dev` / `next build`)        |
| БД / Auth       | Supabase (`@supabase/supabase-js` 2.120.1)   |
| Модальные окна  | `@radix-ui/react-dialog` 1.3.6               |
| Иконки          | `lucide-react` 1.93.0                        |
| Markdown        | `react-markdown` 10.1 + remark-gfm/remark-math |
| Формулы         | KaTeX 0.19.1 + `rehype-katex` 7.0.1          |
| Утилиты         | `clsx`, `tailwind-merge`, `class-variance-authority` |
| Линтер          | ESLint 10 + `eslint-config-next` 16.5.2      |
| Скрипты БД      | `tsx` 4.23.16 (`npm run db:seed`)            |
| Deploy          | не настроен (локальная разработка)           |

## Скрипты `package.json`

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "db:seed": "tsx scripts/seed.ts"
}
```

Тестового скрипта нет. CI (`.github/`) нет.

## Зависимости (основные)

```text
next@16.5.2
react@19.3.1 / react-dom@19.3.1
@supabase/supabase-js@^2.120.1
@radix-ui/react-dialog@^1.3.6
react-markdown@^10.1.0
rehype-katex@^7.0.1 / remark-gfm@^4.0.1 / remark-math@^6.0.0
katex@^0.19.1
lucide-react@^1.93.0
clsx@^2.1.1 / tailwind-merge@^3.7.3 / class-variance-authority@^0.7.1
canvas-confetti@^1.9.4
```

Dev: `tailwindcss@4.3.3`, `@tailwindcss/turbopack@4.3.3`, `typescript@^5`, `eslint@^10`, `eslint-config-next@16.5.2`, `tsx@^4.23.16`, `@types/*`.

## Настройки Next.js 16

`next.config.ts`:

```ts
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
}
```

Важные особенности версии (по `node_modules/next/dist/docs/`):

- `params` в `page`/`generateMetadata` — `Promise`, значение получают через `await params`.
- `generateStaticParams()` используется для статической генерации `/topic/[topicId]`.
- Layouts/pages по умолчанию Server Components; `'use client'` включается только там, где нужны состояние, эффекты и браузерные API.
- Переменные с префиксом `NEXT_PUBLIC_` попадают в браузерный бандл; остальные — только в серверный рантайм.

## Переменные окружения

Имена переменных в `.env.local` (значения не сохраняются в Memory Bank):

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # только scripts/*, не в клиентском коде
```

`.gitignore` исключает `.env`, `.env*.local`, `node_modules`, `/.next`, `/out`, `build`, `dist`, IDE и логи.

## Supabase

### Актуальная схема — `supabase_schema.sql`

Идемпотентна, выполняется один раз в SQL Editor:

| Таблица           | Назначение                                  | Ключевые поля |
|-------------------|---------------------------------------------|---------------|
| `public.users`    | профиль ученика                             | `id uuid` → `auth.users`, `xp`, `level`, `streak_count`, `daily_goal`, `daily_count`, `last_activity_date` |
| `public.topics`   | темы по номерам КИМ                         | `id text`, `subject`, `task_number`, `theory_markdown`, `worked_example jsonb` |
| `public.tasks`    | задачи                                      | `id text`, `topic_id`, `correct_answer`, `accepted_answers text[]`, `formula`, `hints text[]`, `solution_text`, `difficulty`, `points` |
| `public.user_solutions` | решения пользователя                  | `user_id`, `task_id`, `is_correct`, `attempts`, `correct_attempts`, `unique(user_id, task_id)` |
| `public.bookmarks` | закладки                                    | `user_id`, `task_id`, `unique(user_id, task_id)` |

RLS:

- `topics`, `tasks`: `select` для `anon` и `authenticated`.
- `users`, `user_solutions`, `bookmarks`: только `auth.uid() = id/user_id`; insert/update/delete — только владельцу.

Функции/триггеры:

- `handle_new_user()` — `security definer`, создаёт строку `public.users` после INSERT в `auth.users`.
- `submit_solution(p_task_id text, p_user_answer text, p_is_correct boolean)` — `security definer`, atomic: upsert решения, +25 XP за первое верное, пересчёт уровня/стрика/дневной нормы; грант `execute` только `authenticated`.
- Гранты: `select/insert/update` на пользовательские таблицы `authenticated`; `select` на каталог — `anon, authenticated`.

### Устаревший файл

`supabase_schema_auth.sql` помечен как устаревший: он удалял таблицы и создавал `profiles`, из-за чего схема расходилась с кодом. **Не выполнять.** Использовать только `supabase_schema.sql`.

### Seed

`npm run db:seed` → `scripts/seed.ts`:

- читает `NEXT_PUBLIC_SUPABASE_URL` и `SUPABASE_SERVICE_ROLE_KEY`;
- создаёт клиент с `persistSession: false`;
- upsert'ит все темы и задачи из `SUBJECTS_DATA` в `topics`/`tasks`;
- печатает итог: 20 тем, 20 задач.

## Локальная разработка

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # eslint
npm run build      # next build
npm run db:seed    # после применения supabase_schema.sql и настройки .env.local
```

Демо-режим работает без Supabase: `lib/supabase.ts` подставляет заглушки `http://localhost:54321` / `demo-anon-key`, а `AppProvider` держит данные в localStorage.

## Проверки и качество

- 2026-12-19: `npm run lint` — **чисто**.
- `npm run build` в этой сессии не запускался.
- Тесты и CI отсутствуют; при добавлении тестов обновить `package.json` и этот файл.
- Markdown линтером не проверяется; Memory Bank обновляется вручную.

## Правила работы с репозиторием

- Не коммитить `.env.local`, ключи и токены.
- Не применять `supabase_schema_auth.sql`.
- После изменений в `lib/data.ts` / `lib/topic-content.ts` перезапускать `db:seed`, чтобы БД соответствовала коду.
- После каждой значимой проверки обновлять `memory_bank/progress.md` и `activeContext.md`, указывая дату и `last_checked_commit`.

## Известные долги

- Нет автоматических тестов для `isAnswerCorrect`, `scoreExam`, `applyAttempt`, `weakTopics`.
- Нет CI и проверки типов отдельной командой (`npm run build` пока единственная полная проверка).
- Supabase-схема и seed не применены к удалённой БД в рамках этой сессии.
- Нет настроенного деплоя и публичного адреса.
- Часть зависит от статического набора задач; расширение контента требует ручного обогащения `TOPIC_CONTENT`/`TASK_ENRICHMENT`.
