'use client'

import { Award, Flame, Target } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { xpForNextLevel } from '@/lib/analytics'
import { cn } from '@/lib/utils'

interface ActivityWidgetProps {
  editableGoal?: boolean
  className?: string
}

/** Стрик, дневная норма и XP — виджет удержания внимания. */
export default function ActivityWidget({ editableGoal = false, className }: ActivityWidgetProps) {
  const { profile, updateDailyGoal } = useApp()
  const goal = profile.dailyGoal || 10
  const percent = Math.min(100, Math.round((profile.dailyCount / goal) * 100))

  return (
    <div className={cn('rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md', className)}>
      <div className="flex items-center justify-between gap-6">
        <div className="text-center">
          <p className="text-xs font-semibold text-indigo-100">Стрик</p>
          <p className="flex items-center justify-center gap-1 text-2xl font-black text-white">
            {profile.streakCount}
            <Flame className="h-5 w-5 fill-amber-400 text-amber-400" />
          </p>
        </div>
        <div className="h-10 w-px bg-white/20" />
        <div className="text-center">
          <p className="text-xs font-semibold text-indigo-100">Опыт</p>
          <p className="flex items-center justify-center gap-1 text-2xl font-black text-white">
            {profile.xp}
            <Award className="h-5 w-5 text-indigo-200" />
          </p>
        </div>
        <div className="h-10 w-px bg-white/20" />
        <div className="text-center">
          <p className="text-xs font-semibold text-indigo-100">Уровень</p>
          <p className="text-2xl font-black text-white">{profile.level}</p>
        </div>
      </div>

      <div className="mt-4 border-t border-white/15 pt-3">
        <div className="flex items-center justify-between text-xs font-bold text-indigo-100">
          <span className="inline-flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-amber-300" /> Дневная норма
          </span>
          {editableGoal ? (
            <label className="flex items-center gap-1.5">
              <span>{profile.dailyCount} / </span>
              <select
                value={goal}
                onChange={(event) => void updateDailyGoal(Number(event.target.value))}
                className="rounded-lg bg-white/20 px-2 py-0.5 font-black text-white outline-none [&>option]:text-slate-900"
              >
                {[5, 10, 15, 20].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="font-black text-white">
              {profile.dailyCount} / {goal}
            </span>
          )}
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300 transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] font-semibold text-indigo-200">
          {percent >= 100
            ? 'Норма выполнена! Так держать 🔥'
            : `До цели ${goal - profile.dailyCount} задач · ${xpForNextLevel(profile.xp)} XP до нового уровня`}
        </p>
      </div>
    </div>
  )
}
