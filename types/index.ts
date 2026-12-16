export interface Task {
  id: string
  topicId: string
  questionText: string
  correctAnswer: string
  hints: string[]
  solutionText: string
  difficulty: 'easy' | 'medium' | 'hard'
  options?: string[] // для тестов с выбором
}

export interface Topic {
  id: string
  subject: 'physics' | 'math'
  taskNumber: number
  title: string
  theoryMarkdown: string
  tasks: Task[]
}

export interface UserProfile {
  name: string
  avatar: string
  xp: number
  streakCount: number
  level: number
}

export interface UserSolution {
  taskId: string
  isCorrect: boolean
  userAnswer: string
  solvedAt: string
}
