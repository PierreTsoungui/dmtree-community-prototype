// components/chat/ChatDropdown.tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { MessageCircle, ChevronDown } from 'lucide-react'
import type { ChatRoom } from '@/lib/services/chat-room.service'

interface ChatDropdownProps {
  rooms: ChatRoom[]
}

export default function ChatDropdown({ rooms }: ChatDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Debug: Prüfe ob Räume da sind
  console.log('ChatDropdown - Räume Anzahl:', rooms.length)

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => {
          console.log('Dropdown geklickt, isOpen:', !isOpen)
          setIsOpen(!isOpen)
        }}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-all"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Chat</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
          <div className="px-3 py-2 border-b border-gray-100">
            <p className="text-xs font-medium text-gray-400">Chat-Räume</p>
          </div>
          {rooms.length === 0 ? (
            <div className="px-3 py-4 text-center">
              <p className="text-xs text-gray-400">Keine Räume verfügbar</p>
            </div>
          ) : (
            rooms.map((room) => (
              <Link
                key={room.id}
                href={`/chat/${room.slug}`}
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm text-gray-700">{room.name}</span>
                {room.is_system && (
                  <span className="text-[10px] text-gray-400">System</span>
                )}
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  )
}