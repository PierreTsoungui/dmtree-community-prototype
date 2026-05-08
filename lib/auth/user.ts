// lib/auth/user.ts
import 'server-only'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'

export interface AuthUser {
  id: string
  email: string
  role: 'user' | 'admin'
  display_name: string
}

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null
  
  // Profile in EINEM Request holen
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, display_name')
    .eq('id', user.id)
    .single()
  
  return {
    id: user.id,
    email: user.email!,
    role: profile?.role ,
    display_name: profile?.display_name 
  }
})

// Für geschützte Seiten
export const requireUser = cache(async (): Promise<AuthUser> => {
  const user = await getCurrentUser()
  if (!user) throw new Error('Nicht eingeloggt')
  return user
})