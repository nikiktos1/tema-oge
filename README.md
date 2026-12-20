# ОГЭ Плюс

Бесплатная веб-платформа подготовки к ОГЭ: теория в один клик из карточки задачи,
пошаговые подсказки, мгновенная проверка ответа, пробные варианты с таймером,
стрики/XP и аналитика слабых мест.

> Сейчас в каталоге есть математика и физика по номерам КИМ. Данные хранятся в
> Supabase; без настроенного Supabase приложение работает в демо-режиме на
> статичном каталоге и локальном хранилище браузера.

## Что реализовано

- **Главная:** баннер с «Начать подготовку», каталог номеров заданий, виджет
  стрика, XP, уровня и дневной нормы.
- **Теория:** Markdown + LaTeX, шпаргалки и разборы прототипов по шагам для
  каждой темы (данные в `lib/topic-content.ts`).
- **Практика:** панель теории/формулы в shadcn-стиле (Radix Dialog/Sheet)
  прямо из задачи, последовательные подсказки → полное решение, живая
  подсветка ответа (зелёный/красный), закладки.
- **Пробный вариант:** `/exam` — таймер, 10 задач, баллы по сложности и
  перевод в отметку ОГЭ, разбор после завершения.
- **Кабинет:** `/dashboard` — профиль, график прогресса, успеваемость по
  темам, «Требует повторения» (точность < 60%), закладки, синхронизация.
- **База:** 5 таблиц (`users`, `topics`, `tasks`, `user_solutions`,
  `bookmarks`), RLS, триггер профиля и функция `submit_solution` для
  атомарного начисления XP/стрика.

## Стек

Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS 4,
компоненты Dialog/Sheet в стиле shadcn/ui на Radix UI, Supabase
(PostgreSQL, Auth, RLS), Vercel.

**Об аутентификации.** В ТЗ указан NextAuth.js; здесь вход реализован через
нативный Supabase Auth (Email + Google OAuth), потому что только токены
Supabase позволяют корректно применять RLS-политики при записи решений из
браузера. NextAuth можно добавить позже, если появятся `AUTH_SECRET` и
Google OAuth credentials — тогда сессию NextAuth следует связывать с
токеном Supabase.

## Запуск

```bash
npm ci
cp .env.example .env.local   # заполните реальными значениями
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

### Настройка Supabase

1. Создайте проект Supabase.
2. Включите Google provider в **Authentication → Providers** (для входа через
   Google; Email включён по умолчанию).
3. Выполните `supabase_schema.sql` в **SQL Editor** — он создаст таблицы,
   RLS-политики, триггер и функцию `submit_solution`. Скрипт идемпотентен.
4. Заполните каталог: `npm run db:seed` (нужен `SUPABASE_SERVICE_ROLE_KEY`).
5. Добавьте `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY` в
   Vercel для деплоя.

> Старый `supabase_schema_auth.sql` больше не используется — он удалял таблицы
> и создавал несогласованную схему `profiles`.

## Полезные команды

```bash
npm run dev       # разработка
npm run lint      # ESLint
npm run build     # production-сборка
npm run db:seed   # загрузка тем и задач в Supabase
```

## Структура

```
app/                 страницы: главная, тема, /exam, /dashboard
components/          UI: практика, теория, экзамен, дашборд, ui/*
context/AppContext   состояние пользователя, решений, XP и закладок
lib/data.ts          каталог КИМ; lib/topic-content.ts — теория и разборы
lib/analytics.ts     стрики, дневная норма, слабые темы, шкала ОГЭ
supabase_schema.sql  единая схема БД с RLS
scripts/seed.ts      загрузка каталога в Supabase
```
