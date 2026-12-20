# Active Context — ОГЭ Плюс

## Текущий фокус

**2026-12-20 — изменения закоммичены и запушены.** Коммит `f29bb0b4efefc85022227eb84b1877d41e0482bd` («feat: OGE Plus - theory, practice, exam, dashboard and Supabase») в ветке `main`, запушен в `origin/main` (`0754e47..f29bb0b`). Рабочее дерево чистое. Remote `origin` исправлен на `git@github.com:nikiktos1/tema-oge.git`: предыдущий `lucasteamalt12321/tema-oge` не существует, пуш через него завершился `Repository not found`.

**2026-12-19 — создан Memory Bank проекта.** Зафиксировано состояние большого незакоммиченного обновления поверх базового коммита `0754e479921df95eeb99d1d503212087fde1538a` (2026-12-16).

`npm run lint` (eslint 10) — **чисто**. Тестового раннера, CI и деплоя пока нет.

## Что вошло в коммит `f29bb0b`

- **Новый интерфейс и структура.** `app/layout.tsx`, `app/page.tsx`, `app/dashboard/page.tsx`, `app/topic/[topicId]/page.tsx` переписаны; добавлен `app/exam/page.tsx`; удалён старый `components/TopicPageContent.tsx`.
- **Новые компоненты:** `ActivityWidget`, `ExamMode`, `MarkdownContent`, `PracticeArena`, `ProgressChart`, `TheoryDialog`, `TheoryPanel`, `ui/dialog`, `ui/sheet`.
- **`components/Navbar.tsx`** — шапка с навигацией, XP/стриком, модальным входом/регистрацией и кнопкой Google OAuth; показывает «Демо-режим» или «Синхронизация включена».
- **`components/TopicList.tsx`** — hero, ценности, переключатель предметов и карточки тем с прогрессом/точностью.
- **`components/TopicPage.tsx`** — вкладки «Теория» / «Практика», закладка темы, переход в `/exam`.
- **`components/PracticeArena.tsx`** — автосохранение верного ответа через 350 мс, ручная проверка, подсказки, полное решение, закладки, TheoryDialog.
- **`components/ExamMode.tsx`** — пробный вариант: предмет, 15/30/45 минут, 10 задач, таймер, результат, разборы, сохранение ответов.
- **`components/DashboardPageContent.tsx`** — кабинет с метриками, графиком, слабыми темами, закладками, рекомендациями и индикатором синхронизации.
- **`context/AppContext.tsx`** — единый клиентский провайдер: активный предмет, гостевой localStorage, Supabase Auth, загрузка тем/решений/закладок, `saveSolution`, `toggleBookmark`, профиль, `submit_solution` с fallback.
- **`lib/data.ts` + `lib/topic-content.ts`** — каталог КИМ (20 тем/20 задач) и обогащение теорией, разборами, формулами, альтернативными ответами и баллами.
- **`lib/answers.ts`** — нормализация и проверка ответов (включая `17/20` против `0.85`).
- **`lib/analytics.ts`** — XP, уровни, стрики, дневная норма, статистика тем, слабые темы, график, расчёт баллов экзамена.
- **`lib/supabase.ts`** — клиент с graceful degradation без env.
- **`types/index.ts`** — обновлённые доменные типы.
- **Зависимости** (`package.json`): добавлены Radix Dialog, KaTeX, react-markdown/rehype-katex/remark-gfm/remark-math, class-variance-authority, tsx; скрипт `db:seed`.
- **Supabase:** `supabase_schema.sql` переписан как единая идемпотентная схема с RLS и RPC `submit_solution`; `supabase_schema_auth.sql` объявлен устаревшим; `scripts/seed.ts` и `scripts/setup.ts` обновлены.
- **Документация и env:** `README.md` переписан под ОГЭ Плюс (описание, запуск, настройка Supabase, команды); добавлен `.env.example` с заглушками для `NEXT_PUBLIC_*` и `SUPABASE_SERVICE_ROLE_KEY`. Реальные значения остаются только в `.env.local`.
- **Автосгенерированный файл:** появился `next-env.d.ts`.

## Ключевые решения и ограничения

- Next.js 16: `params` в динамических роутах — `Promise`; `generateStaticParams()` для `/topic/[topicId]` строится из статического каталога; `cacheComponents`/`partialPrefetching` включены в `next.config.ts`.
- Server Components остаются тонкими; интерактив вынесен в `'use client'` компоненты. Это соответствует текущим рекомендациям Next.js 16 из `node_modules/next/dist/docs/`.
- Tailwind 4 подключён через Turbopack-loader в `next.config.ts`, а не через устаревший PostCSS-конфиг.
- `.env.local` существует и содержит только перечисленные переменные `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`; файл игнорируется git. Значения в Memory Bank не сохраняются; `.env.example` содержит лишь заглушки.
- `supabase_schema_auth.sql` больше не используется — использовать только `supabase_schema.sql`.
- При отсутствии Supabase-переменных или БД приложение обязано работать в демо-режиме на локальных данных, не падая.
- Коммит и пуш **выполнены** (`f29bb0b`); деплой и применение схемы к удалённому Supabase по-прежнему не выполнялись — требуется отдельное разрешение владельца.

## Проверки

- `npm run lint` (eslint) — **чисто**, 2026-12-19.
- `git push -u origin main` — **успешно**, 2026-12-20 (`0754e47..f29bb0b`).
- `npm run build` и живой UI-смоук в этой сессии — **не выполнялись**.
- Тесты — **отсутствуют** (нет `test`-скрипта и тестовых зависимостей).
- CI — **отсутствует** (`.github/` нет).

## Следующие шаги

1. Прогнать `npm run build` и устранить возможные ошибки типов/сборки.
2. Проверить вручную `/`, `/topic/math-kim-6`, `/exam`, `/dashboard` в демо-режиме.
3. Применять `supabase_schema.sql` к целевому проекту Supabase только после явного разрешения; затем `npm run db:seed`.
4. Проверить вход/регистрацию и Google OAuth на живом проекте, синхронизацию XP/решений/закладок.
5. Добавить базовый test runner и CI (если понадобится), затем закоммитить и запушить изменения отдельным коммитом.
6. Обновить `progress.md` и `projectbrief.md` после каждого значимого шага; в `progress.md` сохранять `last_checked_commit`.

## История быстрых пометок

- 2026-12-16 — базовый коммит `0754e47`: «Initial commit of OGE Plus platform with secure environment variables and KIM structure».
- 2026-12-19 — текущий незакоммиченный слой: theory/exam/dashboard/analytics + Supabase-схема + Memory Bank.
- 2026-12-20 — коммит `f29bb0b` и пуш в `origin/main`; remote исправлен на SSH `nikiktos1/tema-oge`.
