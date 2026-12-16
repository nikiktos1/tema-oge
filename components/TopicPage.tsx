'use client'

import React, { useState, Suspense } from 'react'
import { useParams } from 'next/navigation'
import { useApp, AppProvider } from '@/context/AppContext'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Lightbulb, CheckCircle2, XCircle, Sparkles, Send } from 'lucide-react'

function TopicContent() {
  const params = useParams()
  const topicId = params.topicId as string
  const { solutions, saveSolution, topics } = useApp()

  const topic = topics.find(t => t.id === topicId)

  // Вкладки внутри темы: 'theory' или 'practice'
  const [activeTab, setActiveTab] = useState<'theory' | 'practice'>('theory')
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({})
  const [activeHints, setActiveHints] = useState<Record<string, number>>({})

  if (!topic) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold text-slate-800">Тема не найдена</h2>
            <Link href="/" className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow-md inline-block">Вернуться на главную</Link>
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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
        <Link href="/" className="inline-flex items-center space-x-2 text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Назад к каталогу тем</span>
        </Link>

        {/* Topic Header Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="px-4 py-1.5 bg-indigo-50 text-indigo-700 font-black text-xs rounded-full border border-indigo-100">
              Тип заданий ФИПИ ОГЭ №{topic.taskNumber}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {topic.title}
          </h1>

          {/* 2 разделов: ТЕОРИЯ и ПРАКТИКА */}
          <div className="flex rounded-2xl bg-slate-100 p-1.5 max-w-sm">
            <button
              onClick={() => setActiveTab('theory')}
              className={`flex-1 py-3 px-6 rounded-xl font-extrabold text-sm transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'theory'
                  ? 'bg-white text-indigo-600 shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>📚 Теория</span>
            </button>
            <button
              onClick={() => setActiveTab('practice')}
              className={`flex-1 py-3 px-6 rounded-xl font-extrabold text-sm transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'practice'
                  ? 'bg-white text-indigo-600 shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>✍️ Практика (ФИПИ)</span>
            </button>
          </div>
        </div>

        {/* SECTION 1: THEORY */}
        {activeTab === 'theory' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center space-x-2 text-indigo-900 font-black text-xl">
              <Sparkles className="w-6 h-6 text-indigo-600" />
              <span>Официальный теоретический справочник ОГЭ</span>
            </div>
            <div className="text-slate-700 whitespace-pre-line leading-relaxed text-base bg-slate-50/80 p-6 rounded-2xl border border-slate-200/60 shadow-inner font-medium">
              {topic.theoryMarkdown}
            </div>
            <div className="pt-4 flex justify-end">
              <button
                onClick={() => setActiveTab('practice')}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center space-x-2"
              >
                <span>Перейти к практическим заданиям →</span>
              </button>
            </div>
          </div>
        )}

        {/* SECTION 2: PRACTICE */}
        {activeTab === 'practice' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900 flex items-center space-x-2">
                <span>✍️ Практические задания с сайта ФИПИ</span>
              </h2>
              <span className="text-xs font-bold text-slate-500 bg-white px-3 py-1.5 rounded-full border border-slate-200">
                Всего заданий: {topic.tasks.length}
              </span>
            </div>

            {topic.tasks.map((task, index) => {
              const solutionData = solutions[task.id]
              const hintCount = activeHints[task.id] || 0
              const currentAnswer = userAnswers[task.id] ?? ''

              return (
                <div key={task.id} className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <span className="font-extrabold text-slate-700 text-sm">Задание #{index + 1} (ФИПИ)</span>
                    <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                      task.difficulty === 'easy' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      task.difficulty === 'medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {task.difficulty === 'easy' ? 'Базовый уровень' : task.difficulty === 'medium' ? 'Средний уровень' : 'Сложный уровень'}
                    </span>
                  </div>

                  <div className="text-slate-900 font-bold text-lg sm:text-xl leading-relaxed whitespace-pre-line">
                    {task.questionText}
                  </div>

                  {/* Input & Check */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                    <input
                      type="text"
                      placeholder="Введите ответ..."
                      value={currentAnswer}
                      onChange={(e) => handleAnswerChange(task.id, e.target.value)}
                      disabled={solutionData?.isCorrect}
                      className="flex-1 px-5 py-3.5 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-slate-900 text-lg shadow-inner disabled:bg-slate-100"
                    />
                    <button
                      onClick={() => handleSubmit(task.id, task.correctAnswer)}
                      disabled={solutionData?.isCorrect}
                      className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-emerald-600 text-white font-extrabold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center space-x-2"
                    >
                      <span>{solutionData?.isCorrect ? 'Решено ✓' : 'Проверить'}</span>
                      <Send className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Result feedback */}
                  {solutionData && (
                    <div className={`p-5 rounded-2xl flex items-start space-x-3 animate-in fade-in ${
                      solutionData.isCorrect ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-rose-50 border border-rose-200 text-rose-900'
                    }`}>
                      {solutionData.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="font-black text-lg">Верно! 🎉 Вы заработали +25 XP</p>
                            <p className="text-sm font-semibold opacity-90">Разбор решения: {task.solutionText}</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-black text-lg">Неверный ответ</p>
                            <p className="text-sm font-semibold opacity-90">Попробуйте проанализировать ошибку или воспользуйтесь подсказкой.</p>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Hints section */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => revealHint(task.id, task.hints.length)}
                        className="inline-flex items-center space-x-2 text-xs font-black text-indigo-600 hover:text-indigo-800 transition-colors bg-indigo-50 px-4 py-2 rounded-xl"
                      >
                        <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span>{hintCount === 0 ? '💡 Взять подсказку' : `Подсказка (${hintCount}/${task.hints.length})`}</span>
                      </button>
                    </div>

                    {hintCount > 0 && (
                      <div className="space-y-2 animate-in fade-in">
                        {task.hints.slice(0, hintCount).map((hint, hIdx) => (
                          <div key={hIdx} className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 text-amber-900 text-sm font-semibold">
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
        )}
      </main>
    </div>
  )
}

export default function TopicPage() {
  return (
    <AppProvider>
      <Suspense fallback={<div className="p-12 text-center font-bold text-lg">Загрузка тренажера ОГЭ...</div>}>
        <TopicContent />
      </Suspense>
    </AppProvider>
  )
}
