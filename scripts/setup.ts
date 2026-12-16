import { createClient } from '@supabase/supabase-js'
import { SUBJECTS_DATA } from '../lib/data'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
})

async function setupTables() {
  console.log('Creating tables in Supabase...')
  const { error } = await supabase.from('topics').select('*').limit(1)
  if (error) {
    console.log('Пожалуйста, выполните SQL-скрипт из supabase_schema.sql в SQL Editor Supabase.')
  } else {
    console.log('Таблицы найдены! Заполняем данными...')
    
    const allTopics = [...SUBJECTS_DATA.math.topics, ...SUBJECTS_DATA.physics.topics]

    for (const topic of allTopics) {
      await supabase.from('topics').upsert({
        id: topic.id,
        subject: topic.subject,
        task_number: topic.taskNumber,
        title: topic.title,
        theory_markdown: topic.theoryMarkdown
      })

      for (const task of topic.tasks) {
        await supabase.from('tasks').upsert({
          id: task.id,
          topic_id: task.topicId,
          question_text: task.questionText,
          correct_answer: task.correctAnswer,
          hints: task.hints,
          solution_text: task.solutionText,
          difficulty: task.difficulty
        })
      }
    }
    console.log('✅ Данные успешно загружены!')
  }
}

setupTables()
