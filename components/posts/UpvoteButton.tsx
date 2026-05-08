// components/posts/UpvoteButton.tsx
'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ThumbsUp } from 'lucide-react'
import { getVoteState, subscribeToVotes, toggleVote, clearVoteCache } from '@/lib/services/votes.service'

interface UpvoteButtonProps {
  postId: string
  initialVoteCount: number
}

export default function UpvoteButton({ postId, initialVoteCount }: UpvoteButtonProps) {
  const [voteCount, setVoteCount] = useState(initialVoteCount)
  const [userVoted, setUserVoted] = useState(false)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  // Initial load
  useEffect(() => {
    const loadState = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      
      const state = await getVoteState(postId, user.id)
      setVoteCount(state.voteCount)
      setUserVoted(state.userVoted)
    }
    loadState()
  }, [postId])

  // Realtime Subscription
  useEffect(() => {
    const unsubscribe = subscribeToVotes(postId, (newState) => {
      setVoteCount(newState.voteCount)
      setUserVoted(newState.userVoted)
    })
    return unsubscribe
  }, [postId])

  const handleUpvote = async () => {
    if (loading) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      window.location.href = '/auth/login'
      setLoading(false)
      return
    }

    // Optimistisches Update (nur UI, Service macht eigenes)
    const newCount = userVoted ? voteCount - 1 : voteCount + 1
    setVoteCount(newCount)
    setUserVoted(!userVoted)

    try {
      const newState = await toggleVote(postId, user.id)
      setVoteCount(newState.voteCount)
      setUserVoted(newState.userVoted)
    } catch (error) {
      // Rollback
      const state = await getVoteState(postId, user.id)
      setVoteCount(state.voteCount)
      setUserVoted(state.userVoted)
      console.error('Fehler:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleUpvote}
      disabled={loading}
      className={`flex items-center gap-1.5 transition-colors group ${
        userVoted 
          ? 'text-blue-600' 
          : 'text-gray-500 hover:text-blue-600'
      }`}
    >
      <ThumbsUp 
        className={`w-4 h-4 transition-transform group-hover:scale-110 ${
          userVoted ? 'fill-blue-600' : ''
        }`} 
      />
      <span className="text-sm font-medium">{voteCount}</span>
    </button>
  )
}