'use client'

import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import ActivityWidget from '@/components/ActivityWidget'
import { topicStats } from '@/lib/analytics'
import type { Subject } from '@/types'
import { cn } from '@/lib/utils'

export default function TopicList() {
  const { activeSubject, setActiveSubject, topics, solutions, profile } = useApp()
  const subjectTopics = topics.filter((topic) => topic.subject === activeSubject)
  const stats = topicStats(subjectTopics, solutions)
  const solvedCount = stats.reduce((sum, stat) => sum + stat.solvedTasks, 0)
  const totalCount = subjectTopics.reduce((sum, topic) => sum + topic.tasks.length, 0)

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-8 text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Теория, практика и прогресс в одном месте
            </span>
            <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
              Готовимся к ОГЭ <span className="text-amber-300">без скуки</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-indigo-100 sm:text-base">
              Теория открывается прямо из задачи, подсказки ведут к решению, а стрики и XP
              помогают заниматься регулярно. Выберите номер задания и начните с малого.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-black text-indigo-700 shadow-lg transition-transform hover:scale-[1.02]"
              >
                Начать подготовку <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/exam"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-6 py-3.5 text-sm font-black text-white ring-1 ring-white/30 transition-colors hover:bg-white/25"
              >
                Пробный вариант с таймером
              </Link>
            </div>
          </div>
          <ActivityWidget />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Lightbulb, title: 'Теория в 1 клик', text: 'Формула и разбор примера открываются прямо из карточки задачи.' },
          { icon: CheckCircle2, title: 'Мгновенная проверка', text: 'Ответ подсвечивается сразу: зелёный — верно, красный — ищи подсказку.' },
          { icon: Target, title: 'Прогресс и стрики', text: 'Дневная норма, XP и аналитика слабых мест в личном кабинете.' },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <item.icon className="h-5 w-5 text-indigo-600" />
            <h3 className="mt-3 text-sm font-black text-slate-900">{item.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.text}</p>
          </div>
        ))}
      </section>

      <section id="catalog" className="scroll-mt-28 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Каталог заданий ОГЭ</h2>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              {profile.name}: {solvedCount} из {totalCount} задач по выбранному предмету
            </p>
          </div>
          <div className="flex rounded-2xl bg-slate-200/70 p-1.5">
            {([
              { id: 'math' as Subject, label: 'Математика', icon: Calculator },
              { id: 'physics' as Subject, label: 'Физика', icon: Zap },
            ]).map((subject) => (
              <button
                key={subject.id}
                type="button"
                onClick={() => setActiveSubject(subject.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-black transition-all',
                  activeSubject === subject.id
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800',
                )}
              >
                <subject.icon className="h-4 w-4" />
                {subject.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map(({ topic, solvedTasks, accuracy, attempts }) => {
            const percent = topic.tasks.length > 0 ? Math.round((solvedTasks / topic.tasks.length) * 100) : 0
            return (
              <Link
                key={topic.id}
                href={`/topic/${topic.id}`}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-black text-indigo-700">
                      Задание №{topic.taskNumber}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-500">
                      <CheckCircle2
                        className={cn(
                          'h-4 w-4',
                          percent === 100 ? 'text-emerald-500' : 'text-slate-300',
                        )}
                      />
                      {solvedTasks}/{topic.tasks.length}
                    </span>
                  </div>
                  <h3 className="text-base font-bold leading-snug text-slate-900 group-hover:text-indigo-600">
                    {topic.title}
                  </h3>
                  {attempts > 0 && (
                    <span
                      className={cn(
                        'inline-block rounded-lg px-2 py-1 text-[11px] font-black',
                        accuracy < 60
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-emerald-50 text-emerald-600',
                      )}
                    >
                      Точность {accuracy}%
                    </span>
                  )}
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>Прогресс темы</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-slate-50 py-3 text-sm font-bold text-slate-700 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                  <BookOpen className="h-4 w-4" /> Теория и практика
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
