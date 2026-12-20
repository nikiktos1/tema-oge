import type { Metadata } from 'next'
import ExamMode from '@/components/ExamMode'

export const metadata: Metadata = {
  title: 'Пробный вариант ОГЭ — ОГЭ Плюс',
}

export default function ExamPage() {
  return (
    <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <ExamMode />
    </main>
  )
}
