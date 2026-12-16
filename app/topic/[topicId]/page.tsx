import { SUBJECTS_DATA } from '@/lib/data'

export async function generateStaticParams() {
  const mathTopics = SUBJECTS_DATA.math.topics.map(t => ({ topicId: t.id }))
  const physicsTopics = SUBJECTS_DATA.physics.topics.map(t => ({ topicId: t.id }))
  return [...mathTopics, ...physicsTopics]
}

import TopicPage from '@/components/TopicPage'

export default function Page() {
  return <TopicPage />
}
