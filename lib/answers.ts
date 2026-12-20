import type { Task } from '@/types'

/**
 * Приводит ответ к единому виду: регистр, запятая как десятичный разделитель,
 * пробелы и ненулевые десятичные хвосты (0,850 -> 0.85) не влияют на проверку.
 */
export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/,/g, '.')
    .replace(/\s+/g, '')
    .replace(/^\[|\]$/g, '')
}

export function normalizeNumber(value: string): number | null {
  const normalized = value.trim().replace(/\s/g, '').replace(',', '.')
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null
  const number = Number(normalized)
  return Number.isFinite(number) ? number : null
}

/** Мгновенная проверка ответа с учётом допустимых альтернативных форм. */
export function isAnswerCorrect(task: Task, answer: string): boolean {
  const candidate = normalizeAnswer(answer)
  if (!candidate) return false

  const correct = [task.correctAnswer, ...(task.acceptedAnswers ?? [])].map(normalizeAnswer)
  if (correct.includes(candidate)) return true

  // Численные ответы сравниваем по значению: "0,85", "0.850", "17/20"
  const answerNumber = normalizeNumber(candidate)
  if (answerNumber !== null) {
    return correct.some((item) => {
      const [numerator, denominator] = item.split('/')
      const expectedNumber = normalizeNumber(item)
      if (expectedNumber !== null) return Math.abs(answerNumber - expectedNumber) < 1e-9
      if (denominator) {
        const a = Number(numerator)
        const b = Number(denominator)
        if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) {
          return Math.abs(answerNumber - a / b) < 1e-9
        }
      }
      return false
    })
  }

  return false
}

export type AnswerStatus = 'empty' | 'correct' | 'wrong'

export function answerStatus(task: Task, answer: string): AnswerStatus {
  if (!answer.trim()) return 'empty'
  return isAnswerCorrect(task, answer) ? 'correct' : 'wrong'
}
