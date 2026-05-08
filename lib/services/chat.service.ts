// lib/services/chat.service.ts
import { createClient } from '@/lib/supabase/client'

export interface Message {
  id: string
  content: string
  room_id: string
  user_id: string
  display_name: string
  avatar_url?: string
  created_at: string
}

type UserProfile = {
  display_name: string
  avatar_url?: string
}

type CacheEntry = {
  messages: Message[]
  users: Map<string, UserProfile>
  timestamp: number
}

const messagesCache = new Map<string, CacheEntry>()
const CACHE_TTL = 30 * 1000

// ============================================
// Nachrichten laden (funktioniert ohne Auth)
// ============================================
export async function getMessages(roomId: string, limit = 50): Promise<Message[]> {
  const cached = messagesCache.get(roomId)

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.messages.slice(0, limit)
  }

  const supabase = createClient()

  const { data, error } = await supabase
    .from('messages')
    .select(`
      id,
      content,
      room_id,
      user_id,
      created_at,
      profiles (
        display_name,
        avatar_url
      )
    `)
    .eq('room_id', roomId)
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) throw error

  const userMap = new Map<string, UserProfile>()

  const messages: Message[] = (data ?? []).map((m: any) => {
    const profile = m.profiles
    const user: UserProfile = {
      display_name: profile?.display_name || 'Benutzer',
      avatar_url: profile?.avatar_url
    }
    userMap.set(m.user_id, user)

    return {
      id: m.id,
      content: m.content,
      room_id: m.room_id,
      user_id: m.user_id,
      display_name: user.display_name,
      avatar_url: user.avatar_url,
      created_at: m.created_at
    }
  })

  messagesCache.set(roomId, {
    messages,
    users: userMap,
    timestamp: Date.now()
  })

  return messages
}

// ============================================
// Nachricht senden (userId als Parameter!)
// ============================================
export async function sendMessage(content: string, roomId: string, userId: string) {
  const supabase = createClient()

  const { error } = await supabase
    .from('messages')
    .insert({
      content,
      room_id: roomId,
      user_id: userId  
    })

  if (error) throw error

  // Cache invalidieren
  messagesCache.delete(roomId)
}

// ============================================
// Realtime Subscription
// ============================================


let activeRoomId: string | null = null
let activeChannel: any = null
let activeCallbacks: Set<(msg: Message) => void> = new Set()

export function subscribeToRoom(
  roomId: string,
  onMessage: (msg: Message) => void
): () => void {
  const supabase = createClient()
  
  // Wenn gleicher Raum: Callback hinzufügen
  if (activeRoomId === roomId && activeChannel) {
    activeCallbacks.add(onMessage)
    
    return () => {
      activeCallbacks.delete(onMessage)
      if (activeCallbacks.size === 0 && activeChannel) {
        supabase.removeChannel(activeChannel)
        activeChannel = null
        activeRoomId = null
      }
    }
  }
  
  // Raumwechsel: Alten Channel schließen
  if (activeChannel) {
    supabase.removeChannel(activeChannel)
    activeCallbacks.clear()
    activeChannel = null
    activeRoomId = null
  }
  
  // Neuen Channel für neuen Raum erstellen
  activeRoomId = roomId
  activeCallbacks = new Set([onMessage])
  
  activeChannel = supabase
    .channel(`room:${roomId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'messages',
      filter: `room_id=eq.${roomId}`
    }, async (payload) => {
      const msg = payload.new as any
      
      // resolveUser ohne Cache (vereinfacht)
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, avatar_url')
        .eq('id', msg.user_id)
        .single()
      
      const fullMessage: Message = {
        id: msg.id,
        content: msg.content,
        room_id: msg.room_id,
        user_id: msg.user_id,
        created_at: msg.created_at,
        display_name: profile?.display_name || 'Benutzer',
        avatar_url: profile?.avatar_url
      }

      // Alle registrierten Callbacks aufrufen
      activeCallbacks.forEach(cb => cb(fullMessage))
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        
      }
    })

  return () => {
    activeCallbacks.delete(onMessage)
    if (activeCallbacks.size === 0 && activeChannel) {
      supabase.removeChannel(activeChannel)
      activeChannel = null
      activeRoomId = null
    }
  }
}
// ============================================
// Nachricht löschen (eigene Nachrichten ODER Admin)
// ============================================
export async function deleteMessage(
  messageId: string, 
  currentUserId: string, 
  currentUserRole: string
): Promise<void> {
  const supabase = createClient()
  
 
  const { data: message, error: fetchError } = await supabase
    .from('messages')
    .select('user_id, room_id')
    .eq('id', messageId)
    .single()
  
  if (fetchError) throw new Error('Nachricht nicht gefunden')
  
 
  const isOwnMessage = message.user_id === currentUserId
  const isAdmin = currentUserRole === 'admin'
  
  if (!isOwnMessage && !isAdmin) {
    throw new Error('Keine Berechtigung')
  }
  
 
  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('id', messageId)
  
  if (error) throw new Error("Fehler beim Löschen der Nachricht")
  
  // Cache invalidieren
  if (message?.room_id) {
    messagesCache.delete(message.room_id)
  }
}
// ============================================
// Hilfsfunktion
// ============================================
async function resolveUser(userId: string, cached?: CacheEntry): Promise<UserProfile> {
  let user = cached?.users.get(userId)
  if (user) return user

  const supabase = createClient()
  const { data , error} = await supabase
    .from('profiles')
    .select('display_name, avatar_url')
    .eq('id', userId)
    .single()
 
  user = {
    display_name: data?.display_name || 'Benutzer',
    avatar_url: data?.avatar_url
  }

  cached?.users.set(userId, user)
  return user
}