// app/(dashboard)/layout.tsx
import { getCurrentUser } from '@/lib/auth/user'
import { getChatRooms } from '@/lib/services/chat-room.service'
import Navbar from '@/components/layout/Navbar'

export default async function DashboardLayout({

  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  const chatRooms = await getChatRooms()
  if (!user) {
    const { redirect } = await import('next/navigation')
    redirect('/auth/login')
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar user={user} chatRooms={chatRooms} />
      <main className="py-8">{children}</main>
    </div>
  )
}