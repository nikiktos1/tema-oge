'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { AuthError, User } from '@supabase/supabase-js'
import type { Bookmark, Subject, Topic, UserProfile, UserSolution } from '@/types'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { SUBJECTS_DATA } from '@/lib/data'
import {
  DAILY_GOAL,
  XP_PER_TASK,
  levelFromXp,
  localDateKey,
  shiftDateKey,
} from '@/lib/analytics'

const STORAGE_KEY = 'oge-plus-guest-v1'
const STATIC_TOPICS: Topic[] = [
  ...SUBJECTS_DATA.math.topics,
  ...SUBJECTS_DATA.physics.topics,
]

const GUEST_PROFILE: UserProfile = {
  name: 'Ученик',
  avatar: '🎓',
  xp: 0,
  streakCount: 0,
  level: 1,
  dailyGoal: DAILY_GOAL,
  dailyCount: 0,
  lastActivityDate: null,
}

interface GuestState {
  profile: UserProfile
  solutions: Record<string, UserSolution>
  bookmarks: Record<string, Bookmark>
  activeSubject: Subject
}

function loadGuestState(): GuestState {
  const fallback: GuestState = {
    profile: GUEST_PROFILE,
    solutions: {},
    bookmarks: {},
    activeSubject: 'math',
  }
  if (typeof window === 'undefined') return fallback

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<GuestState>
    return {
      profile: { ...GUEST_PROFILE, ...parsed.profile },
      solutions: parsed.solutions ?? {},
      bookmarks: parsed.bookmarks ?? {},
      activeSubject: parsed.activeSubject === 'physics' ? 'physics' : 'math',
    }
  } catch {
    return fallback
  }
}

interface AppContextType {
  activeSubject: Subject
  setActiveSubject: (subject: Subject) => void
  user: User | null
  profile: UserProfile
  solutions: Record<string, UserSolution>
  topics: Topic[]
  bookmarks: Record<string, Bookmark>
  loading: boolean
  isOnline: boolean
  saveSolution: (taskId: string, userAnswer: string, isCorrect: boolean) => Promise<void>
  toggleBookmark: (taskId: string) => Promise<void>
  updateProfileName: (name: string) => Promise<void>
  updateDailyGoal: (goal: number) => Promise<void>
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null; needsConfirmation?: boolean }>
  signInWithGoogle: () => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

function mapTopic(row: Record<string, unknown>, tasks: Topic['tasks']): Topic {
  const workedExample = row.worked_example as Topic['workedExample']
  return {
    id: String(row.id),
    subject: row.subject === 'physics' ? 'physics' : 'math',
    taskNumber: Number(row.task_number),
    title: String(row.title),
    theoryMarkdown: String(row.theory_markdown ?? ''),
    workedExample: workedExample ?? undefined,
    tasks,
  }
}

function applyAttempt(
  profile: UserProfile,
  solutions: Record<string, UserSolution>,
  taskId: string,
  userAnswer: string,
  isCorrect: boolean,
): { profile: UserProfile; solutions: Record<string, UserSolution> } {
  const wasCorrect = solutions[taskId]?.isCorrect ?? false
  const nextSolutions: Record<string, UserSolution> = {
    ...solutions,
    [taskId]: {
      taskId,
      userAnswer,
      isCorrect: isCorrect || wasCorrect,
      solvedAt: new Date().toISOString(),
      attempts: (solutions[taskId]?.attempts ?? 0) + 1,
      correctAttempts: (solutions[taskId]?.correctAttempts ?? 0) + (isCorrect ? 1 : 0),
    },
  }

  const today = localDateKey()
  const last = profile.lastActivityDate
  const streak =
    last === today
      ? profile.streakCount
      : last === shiftDateKey(today, -1)
        ? profile.streakCount + 1
        : 1
  const dailyCount = new Set(
    Object.values(nextSolutions)
      .filter((solution) => localDateKey(solution.solvedAt) === today)
      .map((solution) => solution.taskId),
  ).size
  const xp = profile.xp + (isCorrect && !wasCorrect ? XP_PER_TASK : 0)

  return {
    solutions: nextSolutions,
    profile: {
      ...profile,
      xp,
      level: levelFromXp(xp),
      streakCount: streak,
      dailyCount,
      lastActivityDate: today,
    },
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeSubject, setActiveSubjectState] = useState<Subject>('math')
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile>(GUEST_PROFILE)
  const [solutions, setSolutions] = useState<Record<string, UserSolution>>({})
  const [bookmarks, setBookmarks] = useState<Record<string, Bookmark>>({})
  const [topics, setTopics] = useState<Topic[]>(STATIC_TOPICS)
  const [loading, setLoading] = useState(true)

  const profileRef = useRef(profile)
  const solutionsRef = useRef(solutions)

  useEffect(() => {
    profileRef.current = profile
    solutionsRef.current = solutions
  }, [profile, solutions])

  const setActiveSubject = useCallback((subject: Subject) => {
    setActiveSubjectState(subject)
  }, [])

  const loadRemoteData = useCallback(async (userId: string) => {
    const [{ data: profileRow }, { data: solutionRows }, { data: bookmarkRows }] =
      await Promise.all([
        supabase.from('users').select('*').eq('id', userId).maybeSingle(),
        supabase.from('user_solutions').select('*').eq('user_id', userId),
        supabase.from('bookmarks').select('*').eq('user_id', userId),
      ])

    if (profileRow) {
      setProfile({
        id: String(profileRow.id),
        name: String(profileRow.name ?? 'Ученик ОГЭ'),
        avatar: String(profileRow.avatar ?? '🎓'),
        xp: Number(profileRow.xp ?? 0),
        streakCount: Number(profileRow.streak_count ?? 0),
        level: Number(profileRow.level ?? 1),
        dailyGoal: Number(profileRow.daily_goal ?? DAILY_GOAL),
        dailyCount: Number(profileRow.daily_count ?? 0),
        lastActivityDate: (profileRow.last_activity_date as string | null) ?? null,
      })
    }

    if (solutionRows) {
      const map: Record<string, UserSolution> = {}
      solutionRows.forEach((row) => {
        map[String(row.task_id)] = {
          taskId: String(row.task_id),
          userAnswer: String(row.user_answer ?? ''),
          isCorrect: Boolean(row.is_correct),
          solvedAt: String(row.solved_at),
          attempts: Number(row.attempts ?? 1),
          correctAttempts: Number(row.correct_attempts ?? (row.is_correct ? 1 : 0)),
        }
      })
      setSolutions(map)
    }

    if (bookmarkRows) {
      const map: Record<string, Bookmark> = {}
      bookmarkRows.forEach((row) => {
        map[String(row.task_id)] = {
          taskId: String(row.task_id),
          createdAt: String(row.created_at),
        }
      })
      setBookmarks(map)
    }
  }, [])

  const loadTopics = useCallback(async () => {
    if (!isSupabaseConfigured) return
    try {
      const [{ data: topicRows, error: topicsError }, { data: taskRows, error: tasksError }] =
        await Promise.all([
          supabase.from('topics').select('*'),
          supabase.from('tasks').select('*'),
        ])
      if (topicsError || tasksError || !topicRows?.length) return

      const staticById = new Map(STATIC_TOPICS.map((topic) => [topic.id, topic]))
      const tasksByTopic = new Map<string, Topic['tasks']>()

      ;(taskRows ?? []).forEach((row) => {
        const topicId = String(row.topic_id)
        const staticTask = STATIC_TOPICS.flatMap((topic) => topic.tasks).find(
          (task) => task.id === String(row.id),
        )
        const task = {
          id: String(row.id),
          topicId,
          questionText: String(row.question_text ?? ''),
          correctAnswer: String(row.correct_answer ?? ''),
          acceptedAnswers:
            (row.accepted_answers as string[] | null) ?? staticTask?.acceptedAnswers ?? [],
          formula: (row.formula as string | null) ?? staticTask?.formula,
          hints: (row.hints as string[] | null) ?? staticTask?.hints ?? [],
          solutionText: String(row.solution_text ?? ''),
          difficulty: (row.difficulty as Topic['tasks'][number]['difficulty']) ?? 'easy',
          points: Number(row.points ?? staticTask?.points ?? 1),
        }
        tasksByTopic.set(topicId, [...(tasksByTopic.get(topicId) ?? []), task])
      })

      const merged = topicRows.map((row) => {
        const topicId = String(row.id)
        const fallback = staticById.get(topicId)
        const theory =
          fallback?.theoryMarkdown && fallback.theoryMarkdown.length > String(row.theory_markdown ?? '').length
            ? fallback.theoryMarkdown
            : String(row.theory_markdown ?? '')
        return {
          ...mapTopic(row as Record<string, unknown>, tasksByTopic.get(topicId) ?? fallback?.tasks ?? []),
          theoryMarkdown: theory,
          workedExample: fallback?.workedExample,
          title: String(row.title ?? fallback?.title ?? ''),
          taskNumber: Number(row.task_number ?? fallback?.taskNumber ?? 0),
          subject: (row.subject === 'physics' ? 'physics' : 'math') as Subject,
        }
      })
      if (merged.length > 0) setTopics(merged)
    } catch (error) {
      console.error('Не удалось загрузить темы из Supabase, используем локальные данные:', error)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function init() {
      const guest = loadGuestState()
      setProfile(guest.profile)
      setSolutions(guest.solutions)
      setBookmarks(guest.bookmarks)
      setActiveSubjectState(guest.activeSubject)

      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.auth.getSession()
          const currentUser = data.session?.user ?? null
          if (active && currentUser) {
            setUser(currentUser)
            await loadRemoteData(currentUser.id)
          }
        } catch (error) {
          console.error('Ошибка загрузки сессии:', error)
        }
      }

      await loadTopics()
      if (active) setLoading(false)
    }

    void init()

    const subscription = isSupabaseConfigured
      ? supabase.auth.onAuthStateChange((_event, session) => {
          const currentUser = session?.user ?? null
          setUser(currentUser)
          if (currentUser) {
            void loadRemoteData(currentUser.id)
          } else {
            const guest = loadGuestState()
            setProfile(guest.profile)
            setSolutions(guest.solutions)
            setBookmarks(guest.bookmarks)
          }
        })
      : { data: { subscription: { unsubscribe: () => undefined } } }

    return () => {
      active = false
      if ('unsubscribe' in subscription.data.subscription) {
        subscription.data.subscription.unsubscribe()
      }
    }
  }, [loadRemoteData, loadTopics])

  // Гостевой режим сохраняется локально, авторизованный — в Supabase
  useEffect(() => {
    if (user) return
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile, solutions, bookmarks, activeSubject }),
      )
    } catch {
      // Приватный режим браузера — просто работаем без сохранения
    }
  }, [user, profile, solutions, bookmarks, activeSubject])

  const saveSolution = useCallback(
    async (taskId: string, userAnswer: string, isCorrect: boolean) => {
      const result = applyAttempt(
        profileRef.current,
        solutionsRef.current,
        taskId,
        userAnswer,
        isCorrect,
      )
      profileRef.current = result.profile
      solutionsRef.current = result.solutions
      setProfile(result.profile)
      setSolutions(result.solutions)
      const nextProfile = result.profile

      if (user && isSupabaseConfigured) {
        const { error } = await supabase.rpc('submit_solution', {
          p_task_id: taskId,
          p_user_answer: userAnswer,
          p_is_correct: isCorrect,
        })
        if (error) {
          // Совместимость с базой без функции submit_solution
          await supabase.from('user_solutions').upsert(
            {
              user_id: user.id,
              task_id: taskId,
              user_answer: userAnswer,
              is_correct: isCorrect,
              solved_at: new Date().toISOString(),
              attempts: result.solutions[taskId]?.attempts ?? 1,
              correct_attempts: result.solutions[taskId]?.correctAttempts ?? 0,
            },
            { onConflict: 'user_id,task_id' },
          )
          if (isCorrect && nextProfile) {
            await supabase
              .from('users')
              .update({
                xp: nextProfile.xp,
                level: nextProfile.level,
                streak_count: nextProfile.streakCount,
                daily_count: nextProfile.dailyCount,
                last_activity_date: localDateKey(),
              })
              .eq('id', user.id)
          }
        }
      }
    },
    [user],
  )

  const toggleBookmark = useCallback(
    async (taskId: string) => {
      const exists = Boolean(bookmarks[taskId])
      setBookmarks((previous) => {
        const next = { ...previous }
        if (next[taskId]) delete next[taskId]
        else next[taskId] = { taskId, createdAt: new Date().toISOString() }
        return next
      })

      if (user && isSupabaseConfigured) {
        if (exists) {
          await supabase.from('bookmarks').delete().eq('user_id', user.id).eq('task_id', taskId)
        } else {
          await supabase.from('bookmarks').upsert(
            { user_id: user.id, task_id: taskId },
            { onConflict: 'user_id,task_id' },
          )
        }
      }
    },
    [bookmarks, user],
  )

  const updateProfileName = useCallback(
    async (name: string) => {
      setProfile((previous) => ({ ...previous, name }))
      if (user && isSupabaseConfigured) {
        await supabase.from('users').update({ name }).eq('id', user.id)
      }
    },
    [user],
  )

  const updateDailyGoal = useCallback(
    async (goal: number) => {
      setProfile((previous) => ({ ...previous, dailyGoal: goal }))
      if (user && isSupabaseConfigured) {
        await supabase.from('users').update({ daily_goal: goal }).eq('id', user.id)
      }
    },
    [user],
  )

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { error: { message: 'Supabase не настроен. Проверьте .env.local.' } as AuthError }
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }, [])

  const signUp = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { error: { message: 'Supabase не настроен. Проверьте .env.local.' } as AuthError }
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/` },
    })
    return { error, needsConfirmation: Boolean(data.user && !data.session) }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    if (!isSupabaseConfigured) {
      return { error: { message: 'Supabase не настроен. Проверьте .env.local.' } as AuthError }
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    })
    return { error }
  }, [])

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut()
    setUser(null)
    const guest = loadGuestState()
    setProfile(guest.profile)
    setSolutions(guest.solutions)
    setBookmarks(guest.bookmarks)
  }, [])

  const value = useMemo<AppContextType>(
    () => ({
      activeSubject,
      setActiveSubject,
      user,
      profile,
      solutions,
      topics,
      bookmarks,
      loading,
      isOnline: user !== null && isSupabaseConfigured,
      saveSolution,
      toggleBookmark,
      updateProfileName,
      updateDailyGoal,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
    }),
    [
      activeSubject,
      setActiveSubject,
      user,
      profile,
      solutions,
      topics,
      bookmarks,
      loading,
      saveSolution,
      toggleBookmark,
      updateProfileName,
      updateDailyGoal,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextType {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
