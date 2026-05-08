// app/(dashboard)/chat/[slug]/page.tsx

import { getChatRoomBySlug } from '@/lib/services/chat-room.service'
import { redirect } from 'next/navigation'
import ChatClient from './ChatClient'
import { getCurrentUser } from '@/lib/auth/user'


interface ChatPageProps {
  params: Promise<{ slug: string }>
}

export default async function ChatRoomPage({ params }: ChatPageProps) {
  const { slug } = await params
  const  user = await getCurrentUser()
   if (!user) {
    redirect('/auth/login')
  }

  const userRole = user?.role || 'user'
  
  // Raum anhand Slug finden
  const currentRoom = await getChatRoomBySlug(slug)
  
  if (!currentRoom) {
    redirect('/chat')
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
      <ChatClient 
        roomId={currentRoom.id}
        roomSlug={currentRoom.slug}
        roomName={currentRoom.name}
        userId={user.id}
        userRole={userRole}
      />
    </div>
  )
}