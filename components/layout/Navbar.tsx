// components/layout/Navbar.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Home, PlusCircle, Leaf, Menu, X, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { ChatRoom } from '@/lib/services/chat-room.service'
import ChatDropdown from '@/components/chat/ChatDropdown'

interface NavbarProps {
  user: any
  chatRooms: ChatRoom[]
}

export default function Navbar({ user, chatRooms }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/feed" className="flex items-center gap-2 shrink-0">
            <Leaf className="w-6 h-6 text-green-600" />
            <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent hidden sm:block">
              dmtree
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden md:flex items-center gap-1">
            <Link 
              href="/feed" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-blue-600 transition-all"
            >
              <Home className="w-4 h-4" />
              <span>Feed</span>
            </Link>

            <ChatDropdown rooms={chatRooms} />

            <Link 
              href="/feed/new" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-blue-600 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Beitrag</span>
            </Link>
          </div>

          {/* DESKTOP USER MENU */}
          <div className="hidden md:flex items-center gap-4">
            <span className="text-sm text-gray-600">{user.email}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Abmelden</span>
            </button>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-all"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white shadow-lg">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900 truncate">{user.email}</p>
          </div>

          <div className="py-2">
            <Link
              href="/feed"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50"
            >
              <Home className="w-4 h-4" />
              <span>Feed</span>
            </Link>
            
            <Link
              href="/feed/new"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Beitrag erstellen</span>
            </Link>
          </div>

          {chatRooms.length > 0 && (
            <div className="border-t border-gray-100 py-2">
              <div className="px-4 py-1">
                <p className="text-xs font-medium text-gray-400">Chat-Räume</p>
              </div>
              {chatRooms.map((room) => (
                <Link
                  key={room.id}
                  href={`/chat/${room.slug}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-2 text-gray-700 hover:bg-gray-50"
                >
                  <span>{room.name}</span>
                  {room.is_system && (
                    <span className="text-[10px] text-gray-400">System</span>
                  )}
                </Link>
              ))}
            </div>
          )}

          <div className="border-t border-gray-100 pt-2 pb-3">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-2 w-full text-left text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              <span>Abmelden</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}