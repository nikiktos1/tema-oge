# System Patterns — ОГЭ Плюс

## Архитектура

```text
                    ┌────────────────────┐
                    │      Browser       │
                    │  React Client UI   │
                    │  localStorage      │
                    └─────────┬──────────┘
                              │ HTTPS
                              ▼
                    ┌────────────────────┐
                    │   Next.js 16       │
                    │   App Router       │
                    │ Server Components  │
                    │  (тонкие страницы) │
                    └─────────┬──────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
    ┌─────────────────────┐         ┌─────────────────────┐
    │ Статический контент │         │     Supabase        │
    │ lib/data.ts         │         │ Auth + Postgres     │
    │ lib/topic-content.ts│         │ (RLS, RPC)          │
    └─────────────────────┘         └─────────────────────┘
```

Принцип: **страницы Next.js задают каркас и метаданные; интерактив и состояние живут в клиентских компонентах; Supabase хранит аккаунты и пользовательские данные; каталог КИМ является частью кода.**

## Структура проекта

```text
tema-oge/
├── app/
│   ├── layout.tsx                 ← RootLayout: шрифты, AppProvider, Navbar, footer
│   ├── page.tsx                   ← / — TopicList
│   ├── exam/page.tsx              ← /exam — ExamMode
│   ├── dashboard/page.tsx         ← /dashboard — DashboardPageContent
│   ├── topic/[topicId]/page.tsx   ← /topic/:id — generateStaticParams + TopicPage
│   ├── globals.css                ← Tailwind 4 + стили markdown
│   └── favicon.ico
├── components/
│   ├── Navbar.tsx                 ← навигация, XP/стрик, auth-модалка
│   ├── TopicList.tsx              ← каталог и переключатель предметов
│   ├── TopicPage.tsx              ← вкладки теории/практики
│   ├── TheoryPanel.tsx            ← теория + worked example
│   ├── TheoryDialog.tsx           ← JIT-теория в Sheet/Dialog
│   ├── MarkdownContent.tsx        ← markdown + GFM + KaTeX
│   ├── PracticeArena.tsx          ← задачи, проверка, подсказки, закладки
│   ├── ExamMode.tsx               ← пробный вариант с таймером
│   ├── ActivityWidget.tsx         ← XP/стрик/дневная норма
│   ├── ProgressChart.tsx          ← SVG-график без внешних библиотек
│   ├── DashboardPageContent.tsx   ← кабинет и аналитика
│   └── ui/{dialog,sheet}.tsx      ← Radix-обёртки
├── context/AppContext.tsx         ← единый клиентский state + Supabase
├── lib/
│   ├── data.ts                    ← BASE_SUBJECTS_DATA + enrichSubject()
│   ├── topic-content.ts           ← TOPIC_CONTENT + TASK_ENRICHMENT
│   ├── answers.ts                 ← нормализация и проверка ответов
│   ├── analytics.ts               ← XP, стрики, статистика, scoring
│   ├── supabase.ts                ← Supabase client + isSupabaseConfigured
│   └── utils.ts                   ← cn()
├── types/index.ts                 ← доменные типы
├── scripts/
│   ├── seed.ts                    ← npm run db:seed
│   └── setup.ts                   ← вспомогательная настройка БД
├── supabase_schema.sql            ← единственная актуальная схема
├── supabase_schema_auth.sql       ← устаревший скрипт (не выполнять)
├── next.config.ts                 ← cacheComponents, partialPrefetching, Turbopack CSS
├── memory_bank/                   ← этот Memory Bank
└── package.json
```

## Паттерны

### 1. Server / Client boundary

- Файлы в `app/` по умолчанию — Server Components: задают `metadata`, разбирают `params`, рендерят один клиентский компонент.
- Динамический роут `/topic/[topicId]` использует `params: Promise<{ topicId: string }>` и `await params`, как требует Next.js 16.
- `generateStaticParams()` перечисляет все 20 тем из `SUBJECTS_DATA`; `generateMetadata()` ищет тему по id.
- Вся интерактивность (`useState`, `useEffect`, `localStorage`, Supabase Auth) находится в компонентах с `'use client'`.
- `AppProvider` монтируется в root layout, поэтому `useApp()` доступен во всём дереве.

### 2. Источник истины контента

- `lib/data.ts` — канонический каталог: предметы, номера КИМ, условия задач, базовые ответы/подсказки.
- `lib/topic-content.ts` — расширение контента: `TOPIC_CONTENT[topicId]` (теория и разбор) и `TASK_ENRICHMENT[taskId]` (формула, дополнительные ответы, баллы).
- `enrichSubject()` собирает итоговую модель `SUBJECTS_DATA`, не дублируя данные вручную.
- Supabase хранит **копию** тем/задач для удалённого доступа; при расхождении приоритет у кодового каталога (fallback-логика в `loadTopics`).
- `scripts/seed.ts` переносит кодовой каталог в БД через service role.

### 3. Состояние пользователя: гость и аккаунт

- `STORAGE_KEY = 'oge-plus-guest-v1'`; в localStorage хранятся `profile`, `solutions`, `bookmarks`, `activeSubject`.
- При отсутствии пользователя все изменения пишутся в localStorage (включая приватный режим — ошибки записи игнорируются).
- При наличии сессии Supabase `loadRemoteData()` загружает профиль, решения и закладки из таблиц; `onAuthStateChange` переключает режимы.
- `isOnline = user !== null && isSupabaseConfigured` используется в UI как «Синхронизация включена».
- `signOut()` возвращает состояние гостя из localStorage.

### 4. Запись решения

- `saveSolution()` сначала обновляет локальный state через чистую функцию `applyAttempt()`:
  - `isCorrect = isCorrect || wasCorrect` — задача считается решённой навсегда;
  - XP начисляется только при первом верном решении;
  - стрик/дневная норма считаются по локальным датам.
- Для авторизованного пользователя вызывается RPC `submit_solution(p_task_id, p_user_answer, p_is_correct)`.
- Если RPC отсутствует (`error`), делается fallback: upsert в `user_solutions` и обновление `users` (совместимость со старой БД).
- `PracticeArena` дополнительно защищает от повторной отправки того же ответа через `savedAnswers` ref.

### 5. Проверка ответов

- `normalizeAnswer()`: trim, lowercase, запятая → точка, удаление пробелов, снятие внешних скобок.
- `normalizeNumber()`: численное сравнение с допуском `1e-9`.
- `isAnswerCorrect()` проверяет `correctAnswer`, `acceptedAnswers` и дробные формы (`17/20` → `0.85`).
- `answerStatus()` возвращает `empty | correct | wrong` для подсветки поля.
- Это клиентская проверка; сервер не перепроверяет текст ответа, а принимает флаг `p_is_correct` от клиента (для текущего демо-уровня).

### 6. Геймификация

- `XP_PER_TASK = 25`, `XP_PER_LEVEL = 100`, `DAILY_GOAL = 10` (пользователь может выбрать 5/10/15/20).
- `levelFromXp(xp) = floor(max(0, xp) / 100) + 1`; `xpForNextLevel()` — до следующего уровня.
- Стрик увеличивается только при первом активном дне; пропуск дня сбрасывает отсчёт к 1.
- `topicStats()` / `weakTopics()` считают точность как `correctAttempts / attempts`; слабые темы — <60% при наличии попыток.
- `progressSeries(days = 7)` строит накопленный ряд верных ответов для SVG-графика.

### 7. Пробный вариант

- Выбираются первые 10 задач активного предмета (`TASKS_IN_VARIANT = 10`).
- Длительность — 15/30/45 минут; таймер через `setInterval` останавливается на нуле.
- `scoreExam()` суммирует `task.points ?? pointsForDifficulty(difficulty)` и переводит процент в отметку 2–5.
- После завершения все отвеченные задачи сохраняются через `saveSolution`, а разборы открываются через `TheoryDialog mode="dialog"`.
- `savedRef` защищает от повторного сохранения при досрочном завершении и авто-завершении по таймеру.

### 8. Supabase и безопасность

- Публичные ключи читаются из `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`; `SUPABASE_SERVICE_ROLE_KEY` используется только в `scripts/`.
- `lib/supabase.ts` создаёт клиент даже без настроек, чтобы не ломать демо-режим.
- RLS в `supabase_schema.sql`:
  - `topics`/`tasks` читаются всеми (`anon`, `authenticated`);
  - `users`, `user_solutions`, `bookmarks` — только владельцу (`auth.uid()`), с политиками insert/update/delete.
- Триггер `handle_new_user()` создаёт профиль в `public.users` при регистрации.
- RPC `submit_solution` — `security definer`, atomic-обновляет решение, XP, уровень, стрик и дневную норму; грант только `authenticated`.
- Все определения политик и функций идемпотентны (`drop policy`, `create or replace`, `if not exists`).

### 9. UI-паттерны

- Tailwind CSS 4 через `@tailwindcss/turbopack` в `next.config.ts`; утилита `cn()` = `clsx` + `tailwind-merge`.
- Модальные окна — Radix UI: `Sheet` (теория из задачи) и `Dialog` (разбор в результатах).
- Иконки — `lucide-react`; график — собственный SVG без chart-библиотеки.
- Теория рендерится как Markdown с GFM-таблицами и LaTeX через KaTeX; формулы без кириллицы оборачиваются в `$...$`.
- Адаптив: мобильная навигация в шапке, сетки `sm:`/`lg:`, sticky-элементы с отступами.

### 10. Деградация и конфигурация

- Без `.env.local`: `isSupabaseConfigured = false`, каталог и тренажёр работают на статических данных.
- Без RPC `submit_solution`: fallback на прямые операции с таблицами.
- Без данных в Supabase: `loadTopics()` оставляет статический `STATIC_TOPICS`.
- `supabase_schema_auth.sql` устарел и не должен применяться — только `supabase_schema.sql`.
- Переменные окружения и секреты не сохраняются в Memory Bank.

## Главная цепочка данных

```text
SUBJECTS_DATA (код)
  → TopicList / TopicPage / PracticeArena / ExamMode
  → ответ пользователя → isAnswerCorrect()
  → saveSolution() → localStorage (гость) или Supabase RPC (аккаунт)
  → XP / streak / dailyCount / attempts / correctAttempts
  → Dashboard: topicStats, weakTopics, progressSeries, scoreExam
```
