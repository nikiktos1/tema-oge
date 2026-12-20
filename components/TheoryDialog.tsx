'use client'

import { BookOpen } from 'lucide-react'
import type { Task, Topic } from '@/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import TheoryPanel from '@/components/TheoryPanel'
import { cn } from '@/lib/utils'

interface TheoryDialogProps {
  topic: Topic
  task?: Task
  mode?: 'sheet' | 'dialog'
  label?: string
  className?: string
}

/** Just-in-Time Theory: открывается прямо из карточки задачи. */
export default function TheoryDialog({
  topic,
  task,
  mode = 'sheet',
  label = 'Посмотреть теорию/формулу',
  className,
}: TheoryDialogProps) {
  const trigger = (
    <button
      type="button"
      className={cn(
        'inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-xs font-black text-indigo-700',
        'transition-colors hover:bg-indigo-100',
        className,
      )}
    >
      <BookOpen className="h-4 w-4" />
      {label}
    </button>
  )

  const content = (
    <>
      <div className="pr-10">
        <h2 className="text-xl font-black text-slate-900">
          Теория к заданию №{topic.taskNumber}
        </h2>
        <p className="mt-1 text-sm text-slate-500">Откройте и вернитесь к задаче за 1 клик.</p>
      </div>

      {task?.formula && (
        <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
          <p className="text-xs font-black uppercase tracking-wide text-indigo-700">
            Шпаргалка к этой задаче
          </p>
          <p className="mt-1 font-semibold text-indigo-950">{task.formula}</p>
        </div>
      )}

      <TheoryPanel topic={topic} className="mt-6 space-y-5" />
    </>
  )

  if (mode === 'dialog') {
    return (
      <Dialog>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="max-w-3xl">
          <DialogHeader className="sr-only">
            <DialogTitle>Теория к заданию №{topic.taskNumber}</DialogTitle>
            <DialogDescription>Теория, формулы и разбор примера.</DialogDescription>
          </DialogHeader>
          {content}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent>
        <SheetTitle className="sr-only">Теория к заданию №{topic.taskNumber}</SheetTitle>
        <SheetDescription className="sr-only">Теория, формулы и разбор примера.</SheetDescription>
        {content}
      </SheetContent>
    </Sheet>
  )
}
