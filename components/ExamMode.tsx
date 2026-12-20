'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Flag,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react'
import type { Subject, Task, Topic } from '@/types'
import { useApp } from '@/context/AppContext'
import { isAnswerCorrect } from '@/lib/answers'
import { scoreExam, type ExamResult } from '@/lib/analytics'
import TheoryDialog from '@/components/TheoryDialog'
import { cn } from '@/lib/utils'

const DURATIONS = [15, 30, 45] // минут
const TASKS_IN_VARIANT = 10

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

export default function ExamMode() {
  const { topics, activeSubject, setActiveSubject, saveSolution, solutions } = useApp()
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup')
  const [duration, setDuration] = useState(30)
  const [remaining, setRemaining] = useState(duration * 60)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [result, setResult] = useState<ExamResult | null>(null)
  const savedRef = useRef(false)

  const subjectTopics = useMemo(
    () => topics.filter((topic) => topic.subject === activeSubject),
    [topics, activeSubject],
  )

  const variantTasks = useMemo<Task[]>(
    () =>
      subjectTopics
        .flatMap((topic) => topic.tasks)
        .slice(0, TASKS_IN_VARIANT),
    [subjectTopics],
  )

  const topicByTask = useMemo(() => {
    const map = new Map<string, Topic>()
    subjectTopics.forEach((topic) => topic.tasks.forEach((task) => map.set(task.id, topic)))
    return map
  }, [subjectTopics])

  useEffect(() => {
    if (phase !== 'running') return
    const timer = window.setInterval(() => {
      setRemaining((previous) => {
        if (previous <= 1) {
          window.clearInterval(timer)
          return 0
        }
        return previous - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [phase])

  useEffect(() => {
    if (phase === 'running' && remaining === 0) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, phase])

  function start() {
    if (variantTasks.length === 0) return
    savedRef.current = false
    setAnswers({})
    setRemaining(duration * 60)
    setCurrentIndex(0)
    setResult(null)
    setPhase('running')
  }

  function finish() {
    if (savedRef.current) return
    savedRef.current = true
    const finalResult = scoreExam(variantTasks, answers)
    setResult(finalResult)
    setPhase('result')
    variantTasks.forEach((task) => {
      const answer = answers[task.id]
      if (answer?.trim()) void saveSolution(task.id, answer, isAnswerCorrect(task, answer))
    })
  }

  if (phase === 'setup') {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-900 to-violet-900 p-8 text-white shadow-xl">
          <p className="text-xs font-black uppercase tracking-widest text-indigo-200">
            Режим экзамена
          </p>
          <h1 className="mt-2 text-3xl font-black">Пробный вариант ОГЭ</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-indigo-100">
            {TASKS_IN_VARIANT} задач, таймер и подсчёт баллов по шкале ОГЭ. После завершения
            откроются ответы и разборы.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <label className="text-xs font-black uppercase tracking-wide text-slate-500">
            Предмет
          </label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {(['math', 'physics'] as Subject[]).map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => setActiveSubject(subject)}
                className={cn(
                  'rounded-2xl border-2 px-4 py-4 text-sm font-black transition-colors',
                  activeSubject === subject
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300',
                )}
              >
                {subject === 'math' ? 'Математика' : 'Физика'}
              </button>
            ))}
          </div>

          <label className="mt-6 block text-xs font-black uppercase tracking-wide text-slate-500">
            Время на вариант
          </label>
          <div className="mt-2 flex flex-wrap gap-3">
            {DURATIONS.map((minutes) => (
              <button
                key={minutes}
                type="button"
                onClick={() => setDuration(minutes)}
                className={cn(
                  'rounded-xl border-2 px-5 py-2.5 text-sm font-black transition-colors',
                  duration === minutes
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300',
                )}
              >
                {minutes} мин
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={start}
            disabled={variantTasks.length === 0}
            className="mt-8 w-full rounded-2xl bg-indigo-600 px-6 py-4 text-sm font-black text-white shadow-lg shadow-indigo-200 transition-colors hover:bg-indigo-700 disabled:bg-slate-300"
          >
            Начать вариант →
          </button>
          {variantTasks.length === 0 && (
            <p className="mt-3 text-center text-sm text-rose-600">
              В выбранном предмете пока нет задач.
            </p>
          )}
        </div>
      </div>
    )
  }

  if (phase === 'result' && result) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 p-8 text-center text-white shadow-xl">
          <Trophy className="mx-auto h-10 w-10 text-amber-300" />
          <h1 className="mt-3 text-3xl font-black">Вариант завершён</h1>
          <p className="mt-2 text-indigo-100">
            {result.points} из {result.maxPoints} баллов · {result.correct} из {result.total} задач
          </p>
          <div className="mt-5 inline-flex items-center gap-3 rounded-2xl bg-white/15 px-6 py-3 text-xl font-black backdrop-blur">
            <span>Отметка: {result.mark}</span>
            <span className="text-indigo-200">|</span>
            <span>{result.percent}%</span>
          </div>
        </div>

        <div className="space-y-3">
          {variantTasks.map((task, index) => {
            const answer = answers[task.id]
            const correct = Boolean(answer?.trim()) && isAnswerCorrect(task, answer)
            return (
              <div
                key={task.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  {correct ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-slate-400">Задача {index + 1}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{task.questionText}</p>
                    <p className="mt-2 text-xs font-bold text-slate-500">
                      Ваш ответ: <span className="text-slate-800">{answer || '—'}</span> · Верно:{' '}
                      <span className="text-emerald-700">{task.correctAnswer}</span>
                    </p>
                    {topicByTask.get(task.id) && (
                      <div className="mt-3">
                        <TheoryDialog
                          topic={topicByTask.get(task.id)!}
                          task={task}
                          label="Разобрать задачу"
                          mode="dialog"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-black text-white hover:bg-indigo-700"
          >
            <RotateCcw className="h-4 w-4" /> Пройти ещё раз
          </button>
          <Link
            href="/dashboard"
            className="rounded-2xl bg-slate-100 px-6 py-3 text-sm font-black text-slate-700 hover:bg-slate-200"
          >
            К прогрессу
          </Link>
        </div>
      </div>
    )
  }

  const task = variantTasks[currentIndex]
  if (!task) return null
  const topic = topicByTask.get(task.id)

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="sticky top-24 z-20 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
        <div className="flex items-center gap-3">
          <Clock3 className="h-5 w-5 text-indigo-600" />
          <span
            className={cn(
              'font-mono text-2xl font-black tabular-nums',
              remaining <= 60 ? 'text-rose-600' : 'text-slate-900',
            )}
          >
            {formatTime(remaining)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {variantTasks.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentIndex(index)}
              title={`Задача ${index + 1}`}
              className={cn(
                'h-8 w-8 rounded-lg text-xs font-black transition-colors',
                index === currentIndex
                  ? 'bg-indigo-600 text-white'
                  : answers[item.id]
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200',
              )}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={finish}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2 text-xs font-black text-rose-700 hover:bg-rose-100"
        >
          <Flag className="h-4 w-4" /> Завершить
        </button>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between">
          <span className="text-sm font-black text-slate-700">
            Задача {currentIndex + 1} из {variantTasks.length}
          </span>
          {topic && (
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              №{topic.taskNumber} · {task.points ?? 1} балл
            </span>
          )}
        </div>
        <p className="mt-5 whitespace-pre-line text-lg font-semibold leading-relaxed text-slate-900">
          {task.questionText}
        </p>
        <input
          type="text"
          value={answers[task.id] ?? ''}
          onChange={(event) =>
            setAnswers((previous) => ({ ...previous, [task.id]: event.target.value }))
          }
          placeholder="Введите ответ"
          className="mt-6 w-full rounded-2xl border-2 border-slate-200 px-5 py-3.5 font-bold text-slate-900 focus:border-indigo-400 focus:outline-none"
        />
        {solutions[task.id] && (
          <p className="mt-2 text-xs text-slate-400">Ранее по этой задаче: {solutions[task.id].isCorrect ? 'верно' : 'была ошибка'}</p>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-200 disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" /> Назад
        </button>
        {currentIndex < variantTasks.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIndex((index) => index + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-black text-white hover:bg-indigo-700"
          >
            Далее <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white hover:bg-emerald-700"
          >
            Завершить <Flag className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}
