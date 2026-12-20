'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  Send,
  XCircle,
} from 'lucide-react'
import type { Task, Topic } from '@/types'
import { useApp } from '@/context/AppContext'
import { answerStatus, type AnswerStatus } from '@/lib/answers'
import { XP_PER_TASK } from '@/lib/analytics'
import TheoryDialog from '@/components/TheoryDialog'
import { cn } from '@/lib/utils'

const difficultyLabels = {
  easy: { label: 'Базовый', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  medium: { label: 'Средний', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  hard: { label: 'Сложный', className: 'bg-rose-50 text-rose-700 border-rose-200' },
}

interface PracticeArenaProps {
  topic: Topic
  tasks?: Task[]
}

/** Тренажёр: мгновенная проверка, теория в 1 клик, подсказки и полное решение. */
export default function PracticeArena({ topic, tasks = topic.tasks }: PracticeArenaProps) {
  const { solutions, bookmarks, saveSolution, toggleBookmark } = useApp()
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [liveStatus, setLiveStatus] = useState<Record<string, AnswerStatus>>({})
  const [hintCounts, setHintCounts] = useState<Record<string, number>>({})
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({})
  const savedAnswers = useRef<Record<string, string>>({})

  // Мгновенная автопроверка: верный ответ сохраняется сразу, ошибка — по кнопке
  useEffect(() => {
    const timer = window.setTimeout(() => {
      tasks.forEach((task) => {
        const answer = answers[task.id] ?? ''
        const status = answerStatus(task, answer)
        setLiveStatus((previous) => ({ ...previous, [task.id]: status }))
        const key = answer.trim().toLowerCase()
        if (
          status === 'correct' &&
          key &&
          savedAnswers.current[task.id] !== key &&
          !solutions[task.id]?.isCorrect
        ) {
          savedAnswers.current[task.id] = key
          void saveSolution(task.id, answer, true)
        }
      })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [answers, tasks, solutions, saveSolution])

  const checkAnswer = (task: Task) => {
    const answer = answers[task.id] ?? ''
    const status = answerStatus(task, answer)
    setLiveStatus((previous) => ({ ...previous, [task.id]: status }))
    const key = answer.trim().toLowerCase()
    if (!key || savedAnswers.current[task.id] === key) return
    savedAnswers.current[task.id] = key
    void saveSolution(task.id, answer, status === 'correct')
  }

  if (tasks.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        Для этой темы пока нет задач.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {tasks.map((task, index) => {
        const solution = solutions[task.id]
        const status = solution?.isCorrect ? 'correct' : (liveStatus[task.id] ?? 'empty')
        const hintCount = hintCounts[task.id] ?? 0
        const badge = difficultyLabels[task.difficulty]
        const inputId = `answer-${task.id}`

        return (
          <article
            key={task.id}
            className="scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-slate-700">
                  Задача #{index + 1}
                </span>
                <span className={cn('rounded-full border px-3 py-1 text-xs font-bold', badge.className)}>
                  {badge.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {solution?.isCorrect && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                    Решено ✓
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void toggleBookmark(task.id)}
                  className={cn(
                    'rounded-xl p-2.5 transition-colors',
                    bookmarks[task.id]
                      ? 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600',
                  )}
                  title={bookmarks[task.id] ? 'Убрать из закладок' : 'В закладки'}
                >
                  <Bookmark className={cn('h-4 w-4', bookmarks[task.id] && 'fill-current')} />
                </button>
              </div>
            </div>

            <p className="mt-5 whitespace-pre-line text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
              {task.questionText}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <TheoryDialog topic={topic} task={task} />
              {task.formula && (
                <span className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">
                  Шпаргалка: {task.formula}
                </span>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                id={inputId}
                type="text"
                value={answers[task.id] ?? (solution?.userAnswer ?? '')}
                onChange={(event) =>
                  setAnswers((previous) => ({ ...previous, [task.id]: event.target.value }))
                }
                onKeyDown={(event) => {
                  if (event.key === 'Enter') checkAnswer(task)
                }}
                disabled={solution?.isCorrect}
                placeholder="Введите ответ и увидите проверку сразу..."
                aria-label={`Ответ на задачу ${index + 1}`}
                className={cn(
                  'min-w-0 flex-1 rounded-2xl border-2 px-5 py-3.5 text-base font-bold text-slate-900 shadow-inner',
                  'focus:outline-none disabled:bg-slate-100',
                  status === 'correct'
                    ? 'border-emerald-400 bg-emerald-50/60'
                    : status === 'wrong'
                      ? 'border-rose-300 bg-rose-50/50'
                      : 'border-slate-200 bg-white focus:border-indigo-400',
                )}
              />
              <button
                type="button"
                onClick={() => checkAnswer(task)}
                disabled={solution?.isCorrect || !(answers[task.id] ?? '').trim()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-100 transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                {solution?.isCorrect ? 'Верно' : 'Проверить'}
                <Send className="h-4 w-4" />
              </button>
            </div>

            {status !== 'empty' && (
              <div
                className={cn(
                  'mt-4 flex items-start gap-3 rounded-2xl border p-4 text-sm',
                  status === 'correct'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900',
                )}
              >
                {status === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                )}
                <div>
                  <p className="font-black">
                    {status === 'correct'
                      ? `Верно! +${XP_PER_TASK} XP`
                      : 'Пока неверно — попробуйте подсказку или откройте теорию'}
                  </p>
                  {status === 'correct' && (
                    <p className="mt-1 text-xs font-semibold opacity-90">
                      Разбор: {task.solutionText}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap gap-2">
                {task.hints.map((hint, hintIndex) => (
                  hintIndex < hintCount && (
                    <div
                      key={hintIndex}
                      className="flex-1 min-w-[220px] rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs font-semibold text-amber-900"
                    >
                      💡 <b>Подсказка {hintIndex + 1}:</b> {hint}
                    </div>
                  )
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {hintCount < task.hints.length ? (
                  <button
                    type="button"
                    onClick={() => setHintCounts((previous) => ({ ...previous, [task.id]: hintCount + 1 }))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-4 py-2 text-xs font-black text-amber-700 hover:bg-amber-100"
                  >
                    <Lightbulb className="h-4 w-4" />
                    Подсказка {hintCount + 1} из {task.hints.length}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSolution((previous) => ({ ...previous, [task.id]: !previous[task.id] }))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-200"
                  >
                    {showSolution[task.id] ? 'Скрыть решение' : 'Полное решение'}
                    <ChevronDown
                      className={cn('h-4 w-4 transition-transform', showSolution[task.id] && 'rotate-180')}
                    />
                  </button>
                )}
              </div>

              {showSolution[task.id] && hintCount >= task.hints.length && (
                <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm font-semibold text-indigo-950">
                  <b>Полное решение.</b> {task.solutionText}
                </div>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
