// components/chat/ChatSidebar.tsx
'use client'

import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getRoomConfig } from '@/lib/constants/chat-rooms'
import type { ChatRoom } from '@/lib/services/chat-room.service'

interface ChatSidebarProps {
  rooms: ChatRoom[]
  isAdmin: boolean
  currentRoomSlug: string
  onCreateRoom?: () => void
}

export default function ChatSidebar({ rooms, isAdmin, currentRoomSlug, onCreateRoom }: ChatSidebarProps) {
  return (
    <aside className="w-72 flex-shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-900">Chat-Räume</h2>
        <p className="text-xs text-gray-400 mt-0.5">Wähle einen Raum für den Austausch</p>
      </div>

      {/* Raum-Liste */}
      <div className="p-2 space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto">
        {rooms.map((room) => {
          const { icon: Icon, color, bgColor, label } = getRoomConfig(room.slug)
          const isActive = currentRoomSlug === room.slug

          return (
            <Link
              key={room.id}
              href={`/chat/${room.slug}`}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
                ${isActive 
                  ? `${bgColor} ${color} shadow-sm` 
                  : 'text-gray-600 hover:bg-gray-50'
                }
              `}
            >
              <span className={isActive ? color : 'text-gray-400'}>
                <Icon className="w-5 h-5" />
              </span>
              <div className="flex-1 min-w-0">
                <p className={`font-medium text-sm truncate ${isActive ? color : 'text-gray-700'}`}>
                  {room.name}
                </p>
                <p className="text-xs text-gray-400 truncate">
                  {room.description}
                </p>
              </div>
              {room.is_system && (
                <span className="text-[10px] text-gray-300 font-mono">system</span>
              )}
            </Link>
          )
        })}
      </div>

      {/* Admin Bereich */}
      {isAdmin && (
        <div className="p-3 border-t border-gray-100 bg-gray-50">
          <button
            onClick={onCreateRoom}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Neuen Raum erstellen</span>
          </button>
          <div className="mt-3 px-3 py-2 bg-blue-50 rounded-xl">
            <p className="text-xs text-blue-600 font-medium">Admin Bereich</p>
            <p className="text-xs text-blue-500 mt-0.5">Du kannst Nachrichten löschen</p>
          </div>
        </div>
      )}
    </aside>
  )
}