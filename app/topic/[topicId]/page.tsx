import { Suspense } from 'react'
import type { Metadata } from 'next'
import TopicPage from '@/components/TopicPage'
import { SUBJECTS_DATA } from '@/lib/data'

type TopicPageProps = { params: Promise<{ topicId: string }> }

export function generateStaticParams() {
  const allTopics = [...SUBJECTS_DATA.math.topics, ...SUBJECTS_DATA.physics.topics]
  return allTopics.map((topic) => ({ topicId: topic.id }))
}

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const { topicId } = await params
  const topic = [...SUBJECTS_DATA.math.topics, ...SUBJECTS_DATA.physics.topics].find(
    (item) => item.id === topicId,
  )
  return { title: topic ? `${topic.title} — ОГЭ Плюс` : 'Тема не найдена — ОГЭ Плюс' }
}

async function TopicDetails({ params }: TopicPageProps) {
  const { topicId } = await params
  return <TopicPage topicId={topicId} />
}

export default function Page({ params }: TopicPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-5xl flex-1 animate-pulse px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-5 w-40 rounded-lg bg-slate-200" />
          <div className="mt-6 h-48 rounded-3xl bg-slate-200" />
          <div className="mt-6 h-64 rounded-3xl bg-slate-100" />
        </div>
      }
    >
      <TopicDetails params={params} />
    </Suspense>
  )
}
