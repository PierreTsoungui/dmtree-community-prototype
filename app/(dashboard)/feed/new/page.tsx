// app/(dashboard)/feed/new/page.tsx
// KEIN 'use client'! Das ist ein Server Component

import { getCurrentUser } from '@/lib/auth/user'
import { redirect } from 'next/navigation'
import NewPostForm from './NewPostForm'

export default async function NewPostPage() {
  
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }
 
  return <NewPostForm userId={user.id} userRole={user.role} />
}