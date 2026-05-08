// app/(dashboard)/chat/[slug]/ChatClient.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import { sendMessage, subscribeToRoom, getMessages, deleteMessage, type Message } from '@/lib/services/chat.service'
import { Send, Loader2, Trash2 } from 'lucide-react'
import { getRoomConfig } from '@/lib/constants/chat-rooms'

interface ChatClientProps {
  roomId: string
  roomSlug: string
  roomName: string
  userId: string
  userRole: string
}

export default function ChatClient({ roomId, roomSlug, roomName, userId, userRole }: ChatClientProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)


  const isAdmin = userRole === 'admin'
  const { icon: Icon, color, bgColor } = getRoomConfig(roomSlug)

  // Nachrichten laden
  useEffect(() => {
  
  
    const loadMessages = async () => {
      setLoading(true)
      try {
        const msgs = await getMessages(roomId, 50)
        setMessages(msgs)
      } catch (error) {
        console.error('Fehler:', error)
      } finally {
        setLoading(false)
      }
    }
    loadMessages()
  }, [roomId])

  // Auto-Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Realtime Subscription
  useEffect(() => {
    const unsubscribe = subscribeToRoom(roomId, (newMessage) => {
  
     setMessages(prev => {
      
      return [...prev, newMessage]
    })
  
    })
    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [roomId])

  // Nachricht senden
  const handleSend = async () => {
    if (!newMessage.trim() || sending) return
    
    setSending(true)
    const content = newMessage.trim()
    setNewMessage('')
    
    try {
      await sendMessage(content, roomId, userId) 
    } catch (error) {
      console.error('Fehler:', error)
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  // Nachricht löschen
  const handleDelete = async (messageId: string, messageUserId: string) => {
    const isOwnMessage = messageUserId === userId
    const canDelete = isOwnMessage || isAdmin
    
    if (!canDelete) return
    
    if (!confirm('Diese Nachricht löschen?')) return
    
    setDeletingId(messageId)
    try {
      await deleteMessage(messageId, userId, userRole)
      setMessages(prev => prev.filter(m => m.id !== messageId))
    } catch (error) {
      console.error('Fehler beim Löschen:', error)
      alert('Löschen fehlgeschlagen')
    } finally {
      setDeletingId(null)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[600px] bg-white rounded-2xl">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className={`${bgColor} px-5 py-3 border-b border-gray-100 flex justify-between items-center`}>
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5" />
          <h2 className={`font-semibold ${color}`}>{roomName}</h2>
          {isAdmin && (
            <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
              Admin
            </span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Icon className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm">Keine Nachrichten</p>
            <p className="text-gray-400 text-xs mt-1">Schreibe die erste Nachricht</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.user_id === userId
            const canDelete = isOwn || isAdmin
            
            return (
              <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group relative`}>
                {/* Nachrichten-Inhalt */}
                <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                  {!isOwn && (
                    <div className="flex items-center gap-2 mb-1 ml-1">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-medium">
                        {msg.display_name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <span className="text-xs text-gray-500">
                        {msg.display_name}
                      </span>
                    </div>
                  )}
                  
                  <div className={`rounded-2xl px-4 py-2.5 ${
                    isOwn 
                      ? 'bg-blue-600 text-white rounded-br-sm' 
                      : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                  }`}>
                    <p className="text-sm break-words whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-1 mx-1">
                    <span className={`text-xs text-gray-400 ${isOwn ? 'text-right' : 'text-left'}`}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    
                    {/* Delete Button (nur wenn berechtigt) */}
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(msg.id, msg.user_id)}
                        disabled={deletingId === msg.id}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500"
                      >
                        {deletingId === msg.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4 bg-gray-50">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Nachricht schreiben..."
            rows={1}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white text-sm"
            style={{ minHeight: '42px', maxHeight: '100px' }}
            disabled={sending}
          />
          <button
            onClick={handleSend}
            disabled={!newMessage.trim() || sending}
            className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}