import { createClient } from '@supabase/supabase-js'
import { SUBJECTS_DATA } from '../lib/data'
import { pointsForDifficulty } from '../lib/analytics'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error(
    'Нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY в .env.local',
  )
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
})

async function seed() {
  console.log('Загрузка тем и задач в Supabase...')
  const allTopics = [...SUBJECTS_DATA.math.topics, ...SUBJECTS_DATA.physics.topics]

  for (const topic of allTopics) {
    const { error: topicError } = await supabase.from('topics').upsert({
      id: topic.id,
      subject: topic.subject,
      task_number: topic.taskNumber,
      title: topic.title,
      theory_markdown: topic.theoryMarkdown,
      worked_example: topic.workedExample ?? null,
    })
    if (topicError) {
      console.error(`Тема ${topic.id}:`, topicError.message)
      continue
    }

    for (const task of topic.tasks) {
      const { error: taskError } = await supabase.from('tasks').upsert({
        id: task.id,
        topic_id: task.topicId,
        question_text: task.questionText,
        correct_answer: task.correctAnswer,
        accepted_answers: task.acceptedAnswers ?? [],
        formula: task.formula ?? null,
        hints: task.hints,
        solution_text: task.solutionText,
        difficulty: task.difficulty,
        points: task.points ?? pointsForDifficulty(task.difficulty),
      })
      if (taskError) console.error(`Задача ${task.id}:`, taskError.message)
    }
  }

  console.log(`Готово: ${allTopics.length} тем, ${allTopics.reduce((sum, t) => sum + t.tasks.length, 0)} задач.`)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
