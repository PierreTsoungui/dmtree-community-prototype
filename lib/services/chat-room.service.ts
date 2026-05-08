// lib/services/chat-room.service.ts
import { getCurrentUser, type AuthUser } from '@/lib/auth/user'
import { createClient as createServerClient } from '@/lib/supabase/server' 

export interface ChatRoom {
  id: string
  name: string
  slug: string
  description: string
  is_active: boolean
  is_system: boolean
  sort_order: number
  created_by: string | null
  created_at: string
}

// Cache für Chat-Räume (5 Minuten)
let roomsCache: {
  data: ChatRoom[]
  timestamp: number
} | null = null
const CACHE_TTL = 5 * 60 * 1000

// ============================================
// Alle aktiven Chat-Räume laden (mit Cache)
// ============================================
export async function getChatRooms(): Promise<ChatRoom[]> {
  // Cache prüfen
  if (roomsCache && Date.now() - roomsCache.timestamp < CACHE_TTL) {
    return roomsCache.data
  }
   console.log('🔄 Cache miss: Lade Räume von DB...')
  
  const supabase =  await createServerClient()
  const { data, error } = await supabase
    .from('chat_rooms')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })
  
  if (error) {
    console.error('Fehler beim Laden der Chat-Räume:', error)
    return roomsCache?.data || []
  }
   console.log('✅ Geladene Räume:', data)
  roomsCache = { data: data || [], timestamp: Date.now() }
  return roomsCache.data
}

// ============================================
// Einzelnen Raum anhand Slug laden (mit Cache)
// ============================================
export async function getChatRoomBySlug(slug: string): Promise<ChatRoom | null> {
  const rooms = await getChatRooms()
  return rooms.find(room => room.slug === slug) || null
}

// ============================================
// Einzelnen Raum anhand ID laden (mit Cache)
// ============================================
export async function getChatRoomById(id: string): Promise<ChatRoom | null> {
  const rooms = await getChatRooms()
  return rooms.find(room => room.id === id) || null
}

// ============================================
// Neuen Raum erstellen (nur Admin)
// ============================================
export async function createChatRoom(
  name: string,
  slug: string,
  description: string
): Promise<ChatRoom> {
  const supabase =  await createServerClient()
  
 
  const user = await getCurrentUser()
  if (!user) throw new Error('Nicht eingeloggt')
  if (user.role !== 'admin') throw new Error('Keine Berechtigung')
  
  const { data, error } = await supabase
    .from('chat_rooms')
    .insert({
      name,
      slug,
      description,
      is_active: true,
      is_system: false,
      created_by: user.id
    })
    .select()
    .single()
  
  if (error) throw new Error(error.message)
  
  // Cache invalidieren
  roomsCache = null
  
  return data
}

// ============================================
// Raum deaktivieren (soft delete, nur Admin)
// ============================================
export async function deactivateChatRoom(roomId: string): Promise<void> {
  const supabase =  await createServerClient()
  
  // User aus zentraler Auth holen
  const user = await getCurrentUser()
  if (!user) throw new Error('Nicht eingeloggt')
  if (user.role !== 'admin') throw new Error('Keine Berechtigung')
  
  // Prüfen ob System-Raum (aus Cache oder DB)
  const room = await getChatRoomById(roomId)
  if (room?.is_system) {
    throw new Error('System-Räume können nicht deaktiviert werden')
  }
  
  const { error } = await supabase
    .from('chat_rooms')
    .update({ is_active: false })
    .eq('id', roomId)
  
  if (error) throw new Error(error.message)
  
  // Cache invalidieren
  roomsCache = null
}