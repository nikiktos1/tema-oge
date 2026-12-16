'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { UserProfile, UserSolution, Topic } from '@/types'
import { supabase } from '@/lib/supabase'
import { SUBJECTS_DATA } from '@/lib/data'

interface AppContextType {
  activeSubject: 'math' | 'physics'
  setActiveSubject: (sub: 'math' | 'physics') => void
  profile: UserProfile | null
  solutions: Record<string, UserSolution>
  topics: Topic[]
  loading: boolean
  user: any
  saveSolution: (taskId: string, userAnswer: string, isCorrect: boolean) => Promise<void>
  updateProfileName: (name: string) => Promise<void>
  signIn: (email: string, pass: string) => Promise<{ error: any }>
  signUp: (email: string, pass: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeSubject, setActiveSubject] = useState<'math' | 'physics'>('math')
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [solutions, setSolutions] = useState<Record<string, UserSolution>>({})
  const [topics, setTopics] = useState<Topic[]>([...SUBJECTS_DATA.math.topics, ...SUBJECTS_DATA.physics.topics])
  const [loading, setLoading] = useState<boolean>(true)

  // 1. Инициализация сессии и подгрузка данных из Supabase
  useEffect(() => {
    async function init() {
      setLoading(true)
      try {
        // Получаем текущего юзера
        const { data: { session } } = await supabase.auth.getSession()
        const currentUser = session?.user ?? null
        setUser(currentUser)

        if (currentUser) {
          await fetchUserData(currentUser.id)
        } else {
          // Создаем дефолтного анонимного гостя с локальным хранением, если не вошел
          setProfile({
            name: 'Гость (Войдите в систему)',
            avatar: '👤',
            xp: 0,
            streakCount: 1,
            level: 1
          })
        }

        // Загружаем темы и задачи из БД
        const { data: dbTopics } = await supabase.from('topics').select('*')
        const { data: dbTasks } = await supabase.from('tasks').select('*')

        if (dbTopics && dbTasks && dbTopics.length > 0) {
          const formattedTopics: Topic[] = dbTopics.map((dt: any) => ({
            id: dt.id,
            subject: dt.subject as 'math' | 'physics',
            taskNumber: dt.task_number,
            title: dt.title,
            theoryMarkdown: dt.theory_markdown,
            tasks: dbTasks
              .filter((dts: any) => dts.topic_id === dt.id)
              .map((dts: any) => ({
                id: dts.id,
                topicId: dts.topic_id,
                questionText: dts.question_text,
                correctAnswer: dts.correct_answer,
                hints: dts.hints || [],
                solutionText: dts.solution_text,
                difficulty: dts.difficulty as 'easy' | 'medium' | 'hard'
              }))
          }))
          setTopics(formattedTopics)
        }
      } catch (err) {
        console.error('Init error:', err)
      } finally {
        setLoading(false)
      }
    }

    init()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const currentUser = session?.user ?? null
      setUser(currentUser)
      if (currentUser) {
        await fetchUserData(currentUser.id)
      } else {
        setProfile({
          name: 'Гость',
          avatar: '👤',
          xp: 0,
          streakCount: 1,
          level: 1
        })
        setSolutions({})
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchUserData = async (userId: string) => {
    // Получаем профиль
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (profileData) {
      setProfile({
        name: profileData.name || 'Ученик',
        avatar: profileData.avatar || '🎓',
        xp: profileData.xp || 0,
        streakCount: profileData.streak_count || 1,
        level: profileData.level || 1
      })
    }

    // Получаем реальные решения из базы
    const { data: solsData } = await supabase
      .from('user_solutions')
      .select('*')
      .eq('user_id', userId)

    if (solsData) {
      const solsMap: Record<string, UserSolution> = {}
      solsData.forEach((s: any) => {
        solsMap[s.task_id] = {
          taskId: s.task_id,
          userAnswer: s.user_answer,
          isCorrect: s.is_correct,
          solvedAt: s.solved_at
        }
      })
      setSolutions(solsMap)
    }
  }

  const saveSolution = async (taskId: string, userAnswer: string, isCorrect: boolean) => {
    const newSolution: UserSolution = {
      taskId,
      userAnswer,
      isCorrect,
      solvedAt: new Date().toISOString()
    }

    setSolutions(prev => ({
      ...prev,
      [taskId]: newSolution
    }))

    if (user) {
      // Сохраняем в Supabase user_solutions
      await supabase.from('user_solutions').upsert({
        user_id: user.id,
        task_id: taskId,
        user_answer: userAnswer,
        is_correct: isCorrect,
        solved_at: new Date().toISOString()
      }, { onConflict: 'user_id,task_id' })

      if (isCorrect && !solutions[taskId]?.isCorrect && profile) {
        const newXp = profile.xp + 25
        const newLevel = Math.floor(newXp / 100) + 1
        setProfile({
          ...profile,
          xp: newXp,
          level: newLevel
        })
        await supabase.from('profiles').update({
          xp: newXp,
          level: newLevel
        }).eq('id', user.id)
      }
    }
  }

  const updateProfileName = async (name: string) => {
    if (profile) {
      setProfile({ ...profile, name })
      if (user) {
        await supabase.from('profiles').update({ name }).eq('id', user.id)
      }
    }
  }

  const signIn = async (email: string, pass: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass })
    return { error }
  }

  const signUp = async (email: string, pass: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password: pass })
    return { error }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    setSolutions({})
  }

  return (
    <AppContext.Provider value={{
      activeSubject,
      setActiveSubject,
      profile,
      solutions,
      topics,
      loading,
      user,
      saveSolution,
      updateProfileName,
      signIn,
      signUp,
      signOut
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
