// app/(dashboard)/feed/new/NewPostForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createPost } from '@/lib/services/posts.service'

type PostCategory = 'news' | 'idea' | 'feedback'

interface NewPostFormProps {
  userId: string   // ← Von Server Component als Prop
  userRole: string // ← Optional, falls für UI
}

export default function NewPostForm({ userId }: NewPostFormProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<PostCategory>('idea')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      await createPost({
        title,
        content,
        category,
        userId  // ← Aus Props, nicht neu geholt!
      })
      router.push('/feed')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl sm:text-2xl">Neuen Beitrag erstellen</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="category">Kategorie</Label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as PostCategory)}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="idea">Idee / Vorschlag</option>
                <option value="news">News / Ankündigung</option>
                <option value="feedback">Feedback</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="title">Titel</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ein aussagekräftiger Titel..."
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="content">Inhalt</Label>
              <Textarea
                id="content"
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Beschreibe deine Idee oder Neuigkeit..."
                required
              />
            </div>
            
            {error && (
              <div className="text-red-500 text-sm bg-red-50 p-2 rounded">
                {error}
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                {loading ? 'Wird erstellt...' : 'Veröffentlichen'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()} className="w-full sm:w-auto">
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}