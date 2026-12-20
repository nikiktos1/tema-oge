'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  ClipboardList,
  Timer,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import TheoryPanel from '@/components/TheoryPanel'
import PracticeArena from '@/components/PracticeArena'
import { cn } from '@/lib/utils'

export default function TopicPage({ topicId }: { topicId: string }) {
  const { topics, bookmarks, toggleBookmark } = useApp()
  const [tab, setTab] = useState<'theory' | 'practice'>('theory')
  const topic = topics.find((item) => item.id === topicId)

  if (!topic) {
    return (
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 text-center">
        <h1 className="text-2xl font-black text-slate-900">Тема не найдена</h1>
        <p className="mt-2 text-slate-500">Возможно, ссылка устарела или тема ещё не добавлена.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-3 text-sm font-black text-white"
        >
          Вернуться к каталогу
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Каталог тем
      </Link>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-block rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-1 text-xs font-black text-indigo-700">
              Тип заданий КИМ ОГЭ №{topic.taskNumber}
            </span>
            <h1 className="max-w-2xl text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              {topic.title}
            </h1>
            <p className="text-sm font-semibold text-slate-500">
              {topic.tasks.length} заданий · теория, подсказки и мгновенная проверка
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void toggleBookmark(topic.tasks[0]?.id ?? topic.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black transition-colors',
                topic.tasks.some((task) => bookmarks[task.id])
                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
              )}
            >
              <Bookmark className={cn('h-4 w-4', topic.tasks.some((task) => bookmarks[task.id]) && 'fill-current')} />
              В закладки
            </button>
            <Link
              href="/exam"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-black text-white hover:bg-slate-800"
            >
              <Timer className="h-4 w-4" /> Пробный вариант
            </Link>
          </div>
        </div>

        <div className="mt-6 flex max-w-md rounded-2xl bg-slate-100 p-1.5">
          <button
            type="button"
            onClick={() => setTab('theory')}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-black transition-all',
              tab === 'theory' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800',
            )}
          >
            <BookOpen className="h-4 w-4" /> Теория
          </button>
          <button
            type="button"
            onClick={() => setTab('practice')}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-black transition-all',
              tab === 'practice' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800',
            )}
          >
            <ClipboardList className="h-4 w-4" /> Практика
          </button>
        </div>
      </header>

      {tab === 'theory' ? (
        <div className="space-y-5">
          <TheoryPanel topic={topic} />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setTab('practice')}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-200 transition-colors hover:bg-indigo-700"
            >
              Перейти к практике <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black text-slate-900">Практические задания</h2>
            <p className="text-xs font-semibold text-slate-500">
              Ответ проверяется сразу · теория открывается в панели справа
            </p>
          </div>
          <PracticeArena topic={topic} />
        </div>
      )}
    </main>
  )
}
