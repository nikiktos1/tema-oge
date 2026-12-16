'use client'

import React, { useState } from 'react'
import Navbar from '@/components/Navbar'
import { useApp } from '@/context/AppContext'
import { Trophy, Flame, Award, CheckCircle2, TrendingUp, AlertCircle, Edit3, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPageContent() {
  const { profile, solutions, topics, updateProfileName } = useApp()
  const [isEditing, setIsEditing] = useState(false)
  const [newName, setNewName] = useState(profile?.name || '')

  const allTopics = topics
  const totalTasksCount = allTopics.reduce((acc, t) => acc + t.tasks.length, 0)
  const solvedTasksCount = Object.values(solutions).filter(s => s.isCorrect).length
  const progressPercent = totalTasksCount > 0 ? Math.round((solvedTasksCount / totalTasksCount) * 100) : 0

  const handleSaveName = () => {
    if (newName.trim()) {
      updateProfileName(newName.trim())
      setIsEditing(false)
    }
  }

  const displayName = profile?.name || 'Гость'
  const displayAvatar = profile?.avatar || '🎓'
  const displayXp = profile?.xp ?? 0
  const displayStreak = profile?.streakCount ?? 1
  const displayLevel = profile?.level ?? 1

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
        {/* Profile Header Card */}
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center text-4xl shadow-lg border border-white/30">
              {displayAvatar}
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-3">
                {isEditing ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-lg focus:outline-none"
                    />
                    <button
                      onClick={handleSaveName}
                      className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-sm transition-colors shadow-md"
                    >
                      Сохранить
                    </button>
                  </div>
                ) : (
                  <>
                    <h1 className="text-3xl font-black tracking-tight">{displayName}</h1>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-1.5 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
                      title="Изменить имя"
                    >
                      <Edit3 className="w-4 h-4 text-white" />
                    </button>
                  </>
                )}
              </div>
              <p className="text-indigo-100 text-sm font-semibold flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Реальные данные из базы Supabase • Уровень {displayLevel} подготовки к ОГЭ</span>
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="px-6 py-3 bg-white text-indigo-700 font-black rounded-2xl shadow-lg hover:bg-indigo-50 transition-colors"
          >
            Вернуться к каталогу тем
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/85 shadow-sm flex items-center space-x-4">
            <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center font-bold text-xl border border-amber-200/80">
              <Flame className="w-7 h-7 fill-amber-500 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-extrabold uppercase tracking-wider">Стрик занятий</p>
              <h3 className="text-2xl font-black text-slate-900">{displayStreak} дня подряд</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/85 shadow-sm flex items-center space-x-4">
            <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-bold text-xl border border-indigo-200/80">
              <Award className="w-7 h-7 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-extrabold uppercase tracking-wider">Опыт (XP)</p>
              <h3 className="text-2xl font-black text-slate-900">{displayXp} XP</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/85 shadow-sm flex items-center space-x-4">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center font-bold text-xl border border-emerald-200/80">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-extrabold uppercase tracking-wider">Решено задач</p>
              <h3 className="text-2xl font-black text-slate-900">{solvedTasksCount} / {totalTasksCount}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/85 shadow-sm flex items-center space-x-4">
            <div className="w-14 h-14 bg-violet-50 text-violet-600 rounded-2xl flex items-center justify-center font-bold text-xl border border-violet-200/80">
              <Trophy className="w-7 h-7 text-violet-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-extrabold uppercase tracking-wider">Уровень ученика</p>
              <h3 className="text-2xl font-black text-slate-900">Уровень {displayLevel}</h3>
            </div>
          </div>
        </div>

        {/* Progress Overview & Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/85 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900 flex items-center space-x-2">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
                <span>Успеваемость по темам ОГЭ</span>
              </h3>
              <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                Общий прогресс: {progressPercent}%
              </span>
            </div>

            <div className="space-y-5">
              {allTopics.map(topic => {
                const solved = topic.tasks.filter(t => solutions[t.id]?.isCorrect).length
                const total = topic.tasks.length
                const pct = total > 0 ? Math.round((solved / total) * 100) : 0

                return (
                  <div key={topic.id} className="space-y-2 bg-slate-50/70 p-4 rounded-2xl border border-slate-100">
                    <div className="flex justify-between items-center text-sm font-bold">
                      <span className="text-slate-900">№{topic.taskNumber}. {topic.title}</span>
                      <span className="text-indigo-600 font-black">{solved}/{total} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                      <div className="bg-gradient-to-r from-indigo-500 to-violet-600 h-3 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/85 p-8 shadow-sm space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-xl font-black text-slate-900 flex items-center space-x-2">
                <AlertCircle className="w-6 h-6 text-amber-500" />
                <span>База данных Supabase</span>
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed font-medium">
                Все ваши решения, правильные ответы и набранные очки опыта привязаны к вашему реальному аккаунту в Supabase.
              </p>
              <div className="p-5 bg-indigo-50 rounded-2xl border border-indigo-200 text-indigo-900 text-sm font-bold space-y-2 shadow-sm">
                <p>🔒 Синхронизация активна</p>
                <p className="text-xs font-semibold leading-relaxed">
                  Войдите под своей учетной записью через кнопку в шапке сайта, чтобы ваши результаты сохранялись в облаке с любого устройства!
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <Link
                href="/"
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center space-x-2 text-center"
              >
                <span>Перейти к тренировкам</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
