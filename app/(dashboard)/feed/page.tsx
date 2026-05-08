'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import UpvoteButton from '@/components/posts/UpvoteButton'
import { Newspaper, Lightbulb, MessageSquare, Share2, MessageCircle, Clock, Plus } from 'lucide-react'

type CategoryType = 'news' | 'idea' | 'feedback'

const CATEGORY_BADGES: Record<CategoryType, any> = {
  news: { label: 'News', icon: <Newspaper className="w-3 h-3" />, color: 'text-blue-700', bgColor: 'bg-blue-50' },
  idea: { label: 'Idee', icon: <Lightbulb className="w-3 h-3" />, color: 'text-green-700', bgColor: 'bg-green-50' },
  feedback: { label: 'Feedback', icon: <MessageSquare className="w-3 h-3" />, color: 'text-purple-700', bgColor: 'bg-purple-50' },
}

export default function FeedPage() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  // ============================================
  // INITIAL LOAD
  // ============================================
  const loadPosts = async () => {
    const { data } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })

    if (!data) return

    const postsWithVotes = await Promise.all(
      data.map(async (post) => {
        const { count } = await supabase
          .from('votes')
          .select('*', { count: 'exact', head: true })
          .eq('post_id', post.id)

        return {
          ...post,
          vote_count: count || 0
        }
      })
    )

    setPosts(postsWithVotes)
    setLoading(false)
  }

  useEffect(() => {
    loadPosts()
  }, [])

  // ============================================
  // REALTIME (STABLE VERSION)
  // ============================================
  useEffect(() => {
    const channel = supabase
      .channel('votes-feed-global')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'votes'
        },
        async (payload: any) => {
          const postId =
            payload.new?.post_id || payload.old?.post_id

          if (!postId) return

          // 🔥 SINGLE SOURCE OF TRUTH
          const { count } = await supabase
            .from('votes')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', postId)

          setPosts(prev =>
            prev.map(post =>
              post.id === postId
                ? { ...post, vote_count: count || 0 }
                : post
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  if (loading) return <div className="text-center py-8">Laden...</div>

  return (
    <div className="max-w-2xl mx-auto px-4">

      <div className="mb-6">
        <Link href="/feed/new" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" />
          Neuer Beitrag
        </Link>
      </div>

      <div className="space-y-5">
        {posts.map(post => {
          const badge = CATEGORY_BADGES[post.category as CategoryType]

          return (
            <div key={post.id} className="bg-white rounded-xl p-4 shadow-sm border">

              <div className="flex justify-between text-xs mb-2">
                <span className={`${badge?.bgColor} ${badge?.color} px-2 py-1 rounded`}>
                  {badge?.label}
                </span>
                <span className="text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(post.created_at).toLocaleDateString('de-DE')}
                </span>
              </div>

              <h2 className="text-lg font-semibold">{post.title}</h2>

              <p className="text-gray-600 mt-2">{post.content}</p>

              <div className="flex items-center gap-4 mt-4">

                <UpvoteButton
                  postId={post.id}
                  initialVoteCount={post.vote_count}
                />

                <button className="flex items-center gap-1 text-gray-500">
                  <MessageCircle className="w-4 h-4" />
                  0
                </button>

                <button className="ml-auto flex items-center gap-1 text-gray-500">
                  <Share2 className="w-4 h-4" />
                  Teilen
                </button>

              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}