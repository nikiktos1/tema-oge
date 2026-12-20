'use client'

import { startTransition, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  Award,
  Bookmark,
  CheckCircle2,
  Cloud,
  CloudOff,
  Edit3,
  Flame,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import ActivityWidget from '@/components/ActivityWidget'
import ProgressChart from '@/components/ProgressChart'
import {
  localDateKey,
  progressSeries,
  topicStats,
  weakTopics,
} from '@/lib/analytics'
import { cn } from '@/lib/utils'

export default function DashboardPageContent() {
  const { profile, solutions, topics, bookmarks, updateProfileName, isOnline } = useApp()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.name)
  const [todayKey, setTodayKey] = useState<string | null>(null)

  // Текущая дата читается после монтирования, чтобы страницу можно было
  // прайм-рендерить с детерминированным HTML (Next.js Cache Components).
  useEffect(() => {
    startTransition(() => setTodayKey(localDateKey()))
  }, [])

  const stats = topicStats(topics, solutions)
  const totalTasks = topics.reduce((sum, topic) => sum + topic.tasks.length, 0)
  const solvedTasks = stats.reduce((sum, stat) => sum + stat.solvedTasks, 0)
  const overallPercent = totalTasks > 0 ? Math.round((solvedTasks / totalTasks) * 100) : 0
  const weak = weakTopics(topics, solutions)
  const chart = todayKey ? progressSeries(solutions, todayKey) : []
  const bookmarkedTasks = Object.keys(bookmarks)
    .map((taskId) => {
      for (const topic of topics) {
        const task = topic.tasks.find((item) => item.id === taskId)
        if (task) return { task, topic }
      }
      return null
    })
    .filter((item): item is { task: (typeof topics)[number]['tasks'][number]; topic: (typeof topics)[number] } => item !== null)

  const recommended = weak
    .flatMap((stat) => stat.topic.tasks.filter((task) => !solutions[task.id]?.isCorrect))
    .slice(0, 5)

  const saveName = () => {
    if (name.trim()) {
      void updateProfileName(name.trim())
      setEditing(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-7 px-4 py-8 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 p-7 text-white shadow-xl sm:p-9">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/30 bg-white/20 text-4xl backdrop-blur">
                {profile.avatar}
              </span>
              <div>
                {editing ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="rounded-xl px-3 py-1.5 text-lg font-black text-slate-900 focus:outline-none"
                      aria-label="Имя ученика"
                    />
                    <button
                      type="button"
                      onClick={saveName}
                      className="rounded-xl bg-emerald-500 px-4 py-1.5 text-sm font-black hover:bg-emerald-600"
                    >
                      Сохранить
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h1 className="text-3xl font-black tracking-tight">{profile.name}</h1>
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="rounded-xl bg-white/20 p-2 hover:bg-white/30"
                      title="Изменить имя"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  </div>
                )}
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-indigo-100">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  Уровень {profile.level} подготовки к ОГЭ
                </p>
              </div>
            </div>
          </div>
          <ActivityWidget editableGoal className="w-full lg:max-w-sm" />
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Flame, label: 'Стрик занятий', value: `${profile.streakCount} дн.`, color: 'text-amber-600', bg: 'bg-amber-50' },
          { icon: Award, label: 'Опыт (XP)', value: `${profile.xp} XP`, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { icon: CheckCircle2, label: 'Решено задач', value: `${solvedTasks} / ${totalTasks}`, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { icon: Target, label: 'Общий прогресс', value: `${overallPercent}%`, color: 'text-violet-600', bg: 'bg-violet-50' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className={cn('flex h-14 w-14 items-center justify-center rounded-2xl', item.bg, item.color)}>
              <item.icon className="h-7 w-7" />
            </span>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">{item.label}</p>
              <p className="mt-1 text-2xl font-black text-slate-900">{item.value}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-black text-slate-900">
              <TrendingUp className="h-6 w-6 text-indigo-600" /> Успеваемость по темам ОГЭ
            </h2>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-black text-indigo-600">
              {overallPercent}% пройдено
            </span>
          </div>

          <ProgressChart points={chart} />

          <div className="space-y-3">
            {stats.map((stat) => (
              <div key={stat.topic.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <Link
                    href={`/topic/${stat.topic.id}`}
                    className="font-bold text-slate-900 hover:text-indigo-600"
                  >
                    №{stat.topic.taskNumber}. {stat.topic.title}
                  </Link>
                  <span className="shrink-0 font-black text-indigo-600">
                    {stat.solvedTasks}/{stat.topic.tasks.length}
                    {stat.attempts > 0 && ` · ${stat.accuracy}%`}
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, stat.accuracy)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 shadow-sm sm:p-7">
            <h2 className="flex items-center gap-2 text-lg font-black text-amber-950">
              <AlertCircle className="h-5 w-5 text-amber-600" /> Требует повторения
            </h2>
            {weak.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-amber-900/80">
                Пока нет тем с точностью ниже 60%. Решите несколько задач — здесь появится
                персональная подборка слабых мест.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {weak.map((stat) => (
                  <Link
                    key={stat.topic.id}
                    href={`/topic/${stat.topic.id}`}
                    className="block rounded-2xl border border-amber-200 bg-white p-4 transition-colors hover:border-amber-400"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-bold text-slate-900">
                        №{stat.topic.taskNumber}. {stat.topic.title}
                      </p>
                      <span className="shrink-0 rounded-lg bg-rose-50 px-2 py-1 text-xs font-black text-rose-600">
                        {stat.accuracy}%
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      {stat.correct} верных из {stat.attempts} попыток
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
              <Bookmark className="h-5 w-5 text-indigo-600" /> Закладки
            </h2>
            {bookmarkedTasks.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Сохраняйте задачи кнопкой с закладкой в тренажёре — они появятся здесь.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {bookmarkedTasks.slice(0, 6).map(({ task, topic }) => (
                  <li key={task.id}>
                    <Link
                      href={`/topic/${topic.id}`}
                      className="block rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700 hover:bg-indigo-50"
                    >
                      №{topic.taskNumber}: {task.questionText.slice(0, 90)}…
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <h2 className="flex items-center gap-2 text-lg font-black text-slate-900">
              {isOnline ? <Cloud className="h-5 w-5 text-emerald-600" /> : <CloudOff className="h-5 w-5 text-slate-400" />}
              {isOnline ? 'Данные в Supabase' : 'Демо-режим'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              {isOnline
                ? 'Решения, XP и дневная норма синхронизируются с вашим аккаунтом.'
                : 'Войдите через шапку сайта, чтобы сохранять прогресс в облаке. Сейчас данные хранятся в этом браузере.'}
            </p>
            {!isOnline && (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="mt-4 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-black text-white hover:bg-indigo-700"
              >
                Войти в аккаунт
              </button>
            )}
          </div>
        </div>
      </section>

      {recommended.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-black text-slate-900">Рекомендуем повторить</h2>
          <p className="mt-1 text-sm text-slate-500">Задачи из тем с точностью ниже 60%.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {recommended.map((task) => {
              const topic = topics.find((item) => item.id === task.topicId)
              return (
                <Link
                  key={task.id}
                  href={`/topic/${task.topicId}`}
                  className="rounded-2xl border border-slate-200 p-4 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                >
                  <span className="text-xs font-black text-indigo-600">№{topic?.taskNumber} · </span>
                  {task.questionText.slice(0, 100)}…
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </main>
  )
}
