'use client'

import { BookOpen, ListOrdered, Sparkles } from 'lucide-react'
import type { Topic } from '@/types'
import MarkdownContent from '@/components/MarkdownContent'

function Formula({ value }: { value: string }) {
  const hasCyrillic = /[А-Яа-яЁё]/.test(value)
  if (hasCyrillic || !value.trim()) {
    return <span className="formula-inline">{value}</span>
  }
  return (
    <span className="formula-inline">
      <MarkdownContent content={`$${value}$`} className="[&_p]:m-0" />
    </span>
  )
}

interface TheoryPanelProps {
  topic: Topic
  className?: string
}

/** Теория и пошаговый разбор прототипа — основной контент страницы темы. */
export default function TheoryPanel({ topic, className }: TheoryPanelProps) {
  const example = topic.workedExample

  return (
    <div className={className ?? 'space-y-6'}>
      <section className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-slate-900">
          <BookOpen className="h-5 w-5 text-indigo-600" />
          Краткая теория и шпаргалка
        </h2>
        <MarkdownContent content={topic.theoryMarkdown} />
      </section>

      {example && (
        <section className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <ListOrdered className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-black text-amber-950">Разбор примера: {example.title}</h2>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white/80 p-4 text-sm font-medium text-amber-950">
            <span className="font-black">Условие.</span> {example.condition}
          </div>

          <ol className="mt-5 space-y-4">
            {example.steps.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4 rounded-2xl border border-amber-100 bg-white p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-sm font-black text-white">
                  {index + 1}
                </span>
                <div className="space-y-2">
                  <p className="font-bold text-slate-900">{step.title}</p>
                  <p className="text-sm leading-relaxed text-slate-600">{step.text}</p>
                  {step.formula && <Formula value={step.formula} />}
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
            <Sparkles className="h-4 w-4" />
            Ответ: {example.answer}
          </div>
        </section>
      )}
    </div>
  )
}
