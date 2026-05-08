import { createClient } from '@/lib/supabase/client'

export async function createPost({
  title,
  content,
  category,
  userId,
}: {
  title: string
  content: string
  category: 'news' | 'idea' | 'feedback'
  userId: string
}) {
  const supabase = createClient()

  const { error } = await supabase
    .from('posts')
    .insert({
      title,
      content,
      category,
      user_id: userId,
    })

  if (error) throw error
}