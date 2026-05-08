
'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { sendMagicLink } from '@/lib/services/auth.service'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'


export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

 
  const handleMagicLink = async (e: React.FormEvent) => {
     e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      await sendMagicLink(email)

      setMessage(
        'Überprüfe dein E-Mail-Postfach, um den Anmeldevorgang abzuschließen.'
      )
    } catch (err: any) {
      setError(err.message)
    }

   setLoading(false)
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 px-4">
      <Card className="w-full max-w-md p-6 shadow-xl">
        
        <CardHeader className="text-center space-y-2 pb-6">
          <CardTitle className="text-2xl font-semibold">
            Willkommen zurück
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Melde dich mit deiner E-Mail an. Falls noch kein Konto existiert,
            wird automatisch eines erstellt.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleMagicLink} className="space-y-6">
          
          <div className="space-y-2">
            <Label htmlFor="email">E-Mail-Adresse</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@unternehmen.de"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11"
            />
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center bg-red-50 border border-red-200 p-3 rounded-md">
              {error}
            </div>
          )}

          {message && (
            <div className="text-green-700 text-sm text-center bg-green-50 border border-green-200 p-3 rounded-md">
              {message}
            </div>
          )}

          <Button type="submit" className="w-full h-11" disabled={loading}>
            {loading ? 'Wird gesendet...' : 'Anmeldelink senden'}
          </Button>

        </form>
      </Card>
    </div>
  )
}
