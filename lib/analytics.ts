import type { Difficulty, Task, Topic, UserSolution } from '@/types'
import { isAnswerCorrect } from '@/lib/answers'

export const DAILY_GOAL = 10
export const XP_PER_TASK = 25
export const XP_PER_LEVEL = 100

export function localDateKey(date: string | Date = new Date()): string {
  const value = typeof date === 'string' ? new Date(date) : date
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function shiftDateKey(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return localDateKey(date)
}

export function levelFromXp(xp: number): number {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1
}

export function xpForNextLevel(xp: number): number {
  const level = levelFromXp(xp)
  return level * XP_PER_LEVEL - xp
}

/** Количество уникальных задач, решённых сегодня (верно или с ошибкой). */
export function dailyCountFromSolutions(solutions: UserSolution[]): number {
  const today = localDateKey()
  const taskIds = new Set(
    solutions.filter((s) => localDateKey(s.solvedAt) === today).map((s) => s.taskId),
  )
  return taskIds.size
}

/** Серия дней: сегодня (или вчера) + последовательные предыдущие дни с активностью. */
export function streakFromSolutions(solutions: UserSolution[]): number {
  if (solutions.length === 0) return 0
  const activeDays = new Set(solutions.map((s) => localDateKey(s.solvedAt)))
  const today = localDateKey()
  let cursor = activeDays.has(today) ? today : shiftDateKey(today, -1)
  let streak = 0
  while (activeDays.has(cursor)) {
    streak += 1
    cursor = shiftDateKey(cursor, -1)
  }
  return streak
}

export interface TopicStats {
  topic: Topic
  attempts: number
  correct: number
  accuracy: number
  solvedTasks: number
}

export function topicStats(topics: Topic[], solutions: Record<string, UserSolution>): TopicStats[] {
  const solutionList = Object.values(solutions)
  return topics.map((topic) => {
    const ids = new Set(topic.tasks.map((task) => task.id))
    const relevant = solutionList.filter((solution) => ids.has(solution.taskId))
    const attempts = relevant.reduce((sum, solution) => sum + (solution.attempts ?? 1), 0)
    const correct = relevant.reduce(
      (sum, solution) => sum + (solution.correctAttempts ?? (solution.isCorrect ? 1 : 0)),
      0,
    )
    const solvedTasks = topic.tasks.filter((task) => solutions[task.id]?.isCorrect).length
    return {
      topic,
      attempts,
      correct,
      accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
      solvedTasks,
    }
  })
}

/** Темы, где доля верных ответов ниже 60%. Не учитываются нетронутые темы. */
export function weakTopics(topics: Topic[], solutions: Record<string, UserSolution>): TopicStats[] {
  return topicStats(topics, solutions)
    .filter((stat) => stat.attempts > 0 && stat.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy)
}

export interface ChartPoint {
  label: string
  value: number
}

/** Накопленное количество верных ответов за последние `days` дней. */
export function progressSeries(
  solutions: Record<string, UserSolution>,
  today: string,
  days = 7,
): ChartPoint[] {
  const list = Object.values(solutions).filter((s) => s.isCorrect)
  const points: ChartPoint[] = []

  for (let index = days - 1; index >= 0; index -= 1) {
    const key = shiftDateKey(today, -index)
    const value = list.filter((solution) => localDateKey(solution.solvedAt) <= key).length
    const [, month, day] = key.split('-')
    points.push({ label: `${Number(day)}.${Number(month)}`, value })
  }
  return points
}

export function pointsForDifficulty(difficulty: Difficulty): number {
  if (difficulty === 'easy') return 1
  if (difficulty === 'medium') return 2
  return 3
}

export interface ExamResult {
  points: number
  maxPoints: number
  percent: number
  mark: 2 | 3 | 4 | 5
  correct: number
  total: number
}

/** Имитация шкалы ОГЭ: баллы по сложности и перевод в отметку. */
export function scoreExam(tasks: Task[], answers: Record<string, string>): ExamResult {
  let points = 0
  let maxPoints = 0
  let correct = 0

  tasks.forEach((task) => {
    const taskPoints = task.points ?? pointsForDifficulty(task.difficulty)
    maxPoints += taskPoints
    if (answers[task.id] && isAnswerCorrect(task, answers[task.id])) {
      points += taskPoints
      correct += 1
    }
  })

  const percent = maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 0
  const mark: ExamResult['mark'] = percent >= 80 ? 5 : percent >= 60 ? 4 : percent >= 35 ? 3 : 2
  return { points, maxPoints, percent, mark, correct, total: tasks.length }
}
