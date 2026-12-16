'use client'

import React, { useState } from 'react'
import { useApp } from '@/context/AppContext'
import Link from 'next/link'
import { BookOpen, CheckCircle2, ArrowRight, Flame, Award, Calculator, Zap, Sparkles } from 'lucide-react'

export default function TopicList() {
  const { activeSubject, setActiveSubject, solutions, topics, profile } = useApp()
  const subjectTopics = topics.filter(t => t.subject === activeSubject)

  const displayName = profile?.name || 'Ученик'
  const displayStreak = profile?.streakCount ?? 1
  const displayXp = profile?.xp ?? 0
  const displayLevel = profile?.level ?? 1

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-3 z-10">
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Подготовка к ОГЭ с сохранением в Supabase</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Привет, {displayName}! 👋
          </h1>
          <p className="text-indigo-100 max-w-lg text-sm sm:text-base leading-relaxed">
            Решения задач, опыт (XP) и прогресс теперь записываются напрямую в вашу защищенную базу данных Supabase.
          </p>
        </div>

        <div className="flex items-center space-x-4 z-10 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
          <div className="text-center px-3">
            <p className="text-xs text-indigo-200 font-medium">Стрик</p>
            <p className="text-2xl font-extrabold flex items-center justify-center space-x-1">
              <span>{displayStreak}</span>
              <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
            </p>
          </div>
          <div className="w-px h-10 bg-white/20" />
          <div className="text-center px-3">
            <p className="text-xs text-indigo-200 font-medium">Опыт</p>
            <p className="text-2xl font-extrabold flex items-center justify-center space-x-1">
              <span>{displayXp}</span>
              <Award className="w-5 h-5 text-indigo-200" />
            </p>
          </div>
          <div className="w-px h-10 bg-white/20" />
          <div className="text-center px-3">
            <p className="text-xs text-indigo-200 font-medium">Уровень</p>
            <p className="text-2xl font-extrabold">{displayLevel}</p>
          </div>
        </div>
      </div>

      {/* Subject switcher tabs */}
      <div className="flex rounded-2xl bg-slate-200/70 p-1.5 max-w-md mx-auto shadow-inner">
        <button
          onClick={() => setActiveSubject('math')}
          className={`flex-1 py-3 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-2 ${
            activeSubject === 'math'
              ? 'bg-white text-indigo-600 shadow-md transform scale-[1.02]'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Математика ОГЭ</span>
        </button>
        <button
          onClick={() => setActiveSubject('physics')}
          className={`flex-1 py-3 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-2 ${
            activeSubject === 'physics'
              ? 'bg-white text-indigo-600 shadow-md transform scale-[1.02]'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>Физика ОГЭ</span>
        </button>
      </div>

      {/* Topics grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjectTopics.map(topic => {
          const solvedCount = topic.tasks.filter(t => solutions[t.id]?.isCorrect).length
          const totalTasks = topic.tasks.length
          const progressPercent = totalTasks > 0 ? Math.round((solvedCount / totalTasks) * 100) : 0

          return (
            <div 
              key={topic.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3.5 py-1 bg-indigo-50 text-indigo-700 font-extrabold text-xs rounded-full border border-indigo-100">
                    Задание №{topic.taskNumber}
                  </span>
                  <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-semibold bg-slate-50 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className={`w-4 h-4 ${solvedCount === totalTasks && totalTasks > 0 ? 'text-emerald-500' : 'text-slate-300'}`} />
                    <span>{solvedCount}/{totalTasks}</span>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {topic.title}
                </h3>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <span>Прогресс темы</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-indigo-500 to-violet-600 h-2.5 rounded-full transition-all duration-500" 
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <Link
                  href={`/topic/${topic.id}`}
                  className="w-full py-3 bg-slate-50 hover:bg-indigo-600 hover:text-white text-slate-700 font-bold text-sm rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 shadow-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Открыть теорию и практику</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
