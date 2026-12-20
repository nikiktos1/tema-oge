export type Subject = 'math' | 'physics'
export type Difficulty = 'easy' | 'medium' | 'hard'

export interface WorkedStep {
  title: string
  text: string
  formula?: string
}

export interface WorkedExample {
  title: string
  condition: string
  steps: WorkedStep[]
  answer: string
}

export interface Task {
  id: string
  topicId: string
  questionText: string
  correctAnswer: string
  /** Альтернативные формы правильного ответа, например "17/20" для 0.85 */
  acceptedAnswers?: string[]
  /** Короткая формула/шпаргалка, доступная из карточки задачи в 1 клик */
  formula?: string
  hints: string[]
  solutionText: string
  difficulty: Difficulty
  /** Баллы за задание в тренажёре варианта (имитация шкалы ОГЭ) */
  points?: number
  options?: string[] // для тестов с выбором
}

export interface Topic {
  id: string
  subject: Subject
  taskNumber: number
  title: string
  theoryMarkdown: string
  workedExample?: WorkedExample
  tasks: Task[]
}

export interface UserProfile {
  id?: string
  name: string
  avatar: string
  xp: number
  streakCount: number
  level: number
  dailyGoal: number
  dailyCount: number
  lastActivityDate?: string | null
}

export interface UserSolution {
  taskId: string
  /** Актуальный статус: задача считается решённой, если её хоть раз решили верно */
  isCorrect: boolean
  userAnswer: string
  solvedAt: string
  /** Счётчики попыток нужны для аналитики слабых мест (<60% верных) */
  attempts: number
  correctAttempts: number
}

export interface Bookmark {
  taskId: string
  createdAt: string
}

export interface SubjectData {
  title: string
  description: string
  icon: string
  topics: Topic[]
}
