// lib/services/votes.service.ts
import { createClient } from '@/lib/supabase/client'

export interface VoteState {
  postId: string
  voteCount: number
  userVoted: boolean
}

const voteCache = new Map<string, VoteState>()

// Verhindert doppelte Updates durch eigenen Realtime-Event
let isOwnAction = false

export async function getVoteState(
  postId: string,
  userId?: string
): Promise<VoteState> {
  const supabase = createClient()

  const countPromise = supabase
    .from('votes')
    .select('*', { count: 'exact', head: true })
    .eq('post_id', postId)

  const userPromise = userId
    ? supabase
        .from('votes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .maybeSingle()
    : null

  const [countRes, userRes] = await Promise.all([
    countPromise,
    userPromise
  ])

  const state: VoteState = {
    postId,
    voteCount: countRes.count || 0,
    userVoted: !!userRes?.data
  }

  voteCache.set(postId, state)
  return state
}

export async function addVote(postId: string, userId: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from('votes')
    .insert({ post_id: postId, user_id: userId })
  if (error && error.code !== '23505') throw error
}

export async function removeVote(postId: string, userId: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from('votes')
    .delete()
    .eq('post_id', postId)
    .eq('user_id', userId)
  if (error) throw error
}

export function clearVoteCache(postId?: string) {
  if (postId) {
    voteCache.delete(postId)
  } else {
    voteCache.clear()
  }
}

// ================================
// REALTIME SUBSCRIPTION (MIT SCHUTZ)
// ================================
export function subscribeToVotes(
  postId: string,
  onUpdate: (state: VoteState) => void
) {
  const supabase = createClient()

  const channel = supabase
    .channel(`votes:${postId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'votes',
        filter: `post_id=eq.${postId}`
      },
      (payload) => {
      
        if (isOwnAction) {
          isOwnAction = false
          return
        }

        const cached = voteCache.get(postId)
        if (!cached) return

        let voteCount = cached.voteCount
        let userVoted = cached.userVoted

        if (payload.eventType === 'INSERT') {
          voteCount += 1
        }

        if (payload.eventType === 'DELETE') {
          voteCount -= 1
          userVoted = false
        }

        const newState: VoteState = {
          ...cached,
          voteCount,
          userVoted
        }

        voteCache.set(postId, newState)
        onUpdate(newState)
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}

// ================================
// TOGGLE VOTE (mit Schutz-Flag)
// ================================
export async function toggleVote(postId: string, userId: string) {
  const cached = voteCache.get(postId)

  if (!cached) {
    return await getVoteState(postId, userId)
  }

  // Setze Flag bevor eigene Aktion startet
  isOwnAction = true

  let newState: VoteState

  if (cached.userVoted) {
    await removeVote(postId, userId)
    newState = {
      ...cached,
      userVoted: false,
      voteCount: cached.voteCount - 1
    }
  } else {
    await addVote(postId, userId)
    newState = {
      ...cached,
      userVoted: true,
      voteCount: cached.voteCount + 1
    }
  }

  voteCache.set(postId, newState)
  return newState
}