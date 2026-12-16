'use client'

import React, { useState } from 'react'
import { useParams } from 'next/navigation'
import { SUBJECTS_DATA } from '@/lib/data'
import { useApp } from '@/context/AppContext'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Lightbulb, CheckCircle2, XCircle, Award, HelpCircle } from 'lucide-react'

export default function TopicPageContent() {
  const params = useParams()
  const topicId = params.topicId as string
  const { solutions, saveSolution } = useApp()

  // Find topic in math or physics
  const topic = [...SUBJECTS_DATA.math.topics, ...SUBJECTS_DATA.physics.topics].find(t => t.id === topicId)

  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({})
  const [showTheory, setShowTheory] = useState(false)
  const [activeHints, setActiveHints] = useState<Record<string, number>>({})

  if (!topic) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold text-slate-800">Тема не найдена</h2>
            <Link href="/" className="text-indigo-600 font-semibold hover:underline">Вернуться на главную</Link>
          </div>
        </div>
      </div>
    )
  }

  const handleAnswerChange = (taskId: string, val: string) => {
    setUserAnswers(prev => ({ ...prev, [taskId]: val }))
  }

  const handleSubmit = (taskId: string, correctAnswer: string) => {
    const ans = userAnswers[taskId]?.trim() || ''
    const isCorrect = ans.toLowerCase() === correctAnswer.toLowerCase()
    saveSolution(taskId, ans, isCorrect)
  }

  const revealHint = (taskId: string, maxHints: number) => {
    setActiveHints(prev => {
      const current = prev[taskId] || 0
      if (current < maxHints) {
        return { ...prev, [taskId]: current + 1 }
      }
      return prev
    })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Back link */}
        <Link href="/" className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Назад к каталогу тем</span>
        </Link>

        {/* Topic Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-full border border-indigo-100">
              Задание №{topic.taskNumber} ОГЭ
            </span>
            <button
              onClick={() => setShowTheory(!showTheory)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <BookOpen className="w-4 h-4" />
              <span>{showTheory ? 'Скрыть теорию' : 'Посмотреть теорию'}</span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {topic.title}
          </h1>

          {/* Theory Box Modal/Drawer */}
          {showTheory && (
            <div className="mt-6 p-6 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-3 animate-in fade-in duration-300">
              <h3 className="font-bold text-indigo-900 text-lg flex items-center space-x-2">
                <span>📚 Справочная теория и формулы</span>
              </h3>
              <div className="text-slate-700 whitespace-pre-line leading-relaxed text-sm bg-white p-4 rounded-lg border border-indigo-100 shadow-sm">
                {topic.theoryMarkdown}
              </div>
            </div>
          )}
        </div>

        {/* Tasks Practice Arena */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <span>✍️ Практические задания</span>
          </h2>

          {topic.tasks.map((task, index) => {
            const solutionData = solutions[task.id]
            const hintCount = activeHints[task.id] || 0
            const currentAnswer = userAnswers[task.id] ?? ''

            return (
              <div key={task.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <span className="font-bold text-slate-700 text-sm">Задача #{index + 1}</span>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    task.difficulty === 'easy' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    task.difficulty === 'medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                    'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}>
                    {task.difficulty === 'easy' ? 'Базовый уровень' : task.difficulty === 'medium' ? 'Средний уровень' : 'Сложный уровень'}
                  </span>
                </div>

                <div className="text-slate-900 font-medium text-lg">
                  {task.questionText}
                </div>

                {/* Input & Check */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                  <input
                    type="text"
                    placeholder="Введите ответ..."
                    value={currentAnswer}
                    onChange={(e) => handleAnswerChange(task.id, e.target.value)}
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900"
                  />
                  <button
                    onClick={() => handleSubmit(task.id, task.correctAnswer)}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition-colors"
                  >
                    Проверить
                  </button>
                </div>

                {/* Result feedback */}
                {solutionData && (
                  <div className={`p-4 rounded-xl flex items-center space-x-3 ${
                    solutionData.isCorrect ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'
                  }`}>
                    {solutionData.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                        <div>
                          <p className="font-bold">Верно! 🎉 Вы заработали +25 XP</p>
                          <p className="text-xs opacity-90 mt-1">Правильное решение: {task.solutionText}</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                        <div>
                          <p className="font-bold">Не совсем верно. Попробуйте еще раз или воспользуйтесь подсказкой.</p>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Hints section */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => revealHint(task.id, task.hints.length)}
                      className="inline-flex items-center space-x-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                    >
                      <Lightbulb className="w-4 h-4 text-amber-500" />
                      <span>{hintCount === 0 ? 'Получить подсказку' : `Подсказка (${hintCount}/${task.hints.length})`}</span>
                    </button>
                  </div>

                  {hintCount > 0 && (
                    <div className="space-y-2">
                      {task.hints.slice(0, hintCount).map((hint, hIdx) => (
                        <div key={hIdx} className="p-3 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900 text-xs font-medium">
                          💡 <b>Подсказка {hIdx + 1}:</b> {hint}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
