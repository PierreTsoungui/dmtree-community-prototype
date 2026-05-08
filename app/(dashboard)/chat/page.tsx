// app/(dashboard)/chat/page.tsx
import { getChatRooms } from '@/lib/services/chat-room.service'
import { createClient } from '@/lib/supabase/server'
import { getRoomConfig } from '@/lib/constants/chat-rooms'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default async function ChatOverviewPage() {
  const supabase = await createClient()
  const rooms = await getChatRooms()
  
  // Letzte Nachrichten pro Raum
  const roomsWithStats = await Promise.all(
    rooms.map(async (room) => {
      const { data: lastMsg } = await supabase
        .from('messages')
        .select('content, created_at')
        .eq('room_id', room.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()  // ← maybeSingle() verhindert Fehler wenn keine Nachricht
      
      return {
        ...room,
        lastMessage: lastMsg?.content?.slice(0, 60),
        lastActivity: lastMsg?.created_at
      }
    })
  )
  
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Chat</h1>
        <p className="text-gray-500 mt-1">Wähle einen Raum für den themenspezifischen Austausch</p>
      </div>
      
      {/* Raum-Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roomsWithStats.map((room) => {
          const { icon: Icon, color, bgColor, label } = getRoomConfig(room.slug)
          
          return (
            <Link
              key={room.id}
              href={`/chat/${room.slug}`}
              className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all duration-200 hover:border-gray-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${bgColor} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                {room.is_system && (
                  <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    System
                  </span>
                )}
              </div>
              
              <h3 className="font-semibold text-gray-900 mb-1">{room.name}</h3>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{room.description}</p>
              
              {room.lastMessage && (
                <p className="text-xs text-gray-400 truncate border-t pt-2 mt-2">
                  {room.lastMessage}
                </p>
              )}
              
              <div className="flex items-center justify-end mt-2 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs font-medium">Beitreten</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}