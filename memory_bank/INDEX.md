# Memory Bank — ОГЭ Плюс

Обновлено: 2026-12-19

Индекс Memory Bank проекта `tema-oge`. Структура и назначение файлов — по образцу `GAL/memory_bank`; формат индекса — по образцу глобального `~/memory_bank/INDEX.md`.

| Файл | Назначение |
|---|---|
| [projectbrief.md](projectbrief.md) | Цель проекта, рамки версии, что не входит, deliverables и успех |
| [productContext.md](productContext.md) | Проблема, решение, принципы, аудитория, North Star, продуктовый цикл |
| [activeContext.md](activeContext.md) | Текущий фокус, незакоммиченные изменения, решения, проверки, следующие шаги |
| [progress.md](progress.md) | Хронология работ, статус deliverables, `last_checked_commit` |
| [systemPatterns.md](systemPatterns.md) | Архитектура, структура проекта, паттерны состояния/RLS/UI и цепочка данных |
| [techContext.md](techContext.md) | Стек, зависимости, env, Supabase-схема, локальная разработка, долги |

## Как пользоваться

1. Перед началом работы прочитать `projectbrief.md`, `activeContext.md` и `progress.md`.
2. После изменений обновить затронутые файлы; новые факты добавлять в `activeContext.md` и `progress.md` сверху с датой.
3. Не сохранять секреты из `.env.local` и значения ключей Supabase.
4. `supabase_schema_auth.sql` устарел — использовать только `supabase_schema.sql`.

Всего файлов: 6 (+ этот индекс).
