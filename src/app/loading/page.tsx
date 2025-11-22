'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Loader2, CheckCircle } from 'lucide-react'
import { createClientClient } from '@/lib/supabase/index'

export default function LoadingPage() {
  const router = useRouter()
  const [loadingStep, setLoadingStep] = useState('Authenticating...')

  useEffect(() => {
    const redirectUser = async () => {
      try {
        const supabase = createClientClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          router.push('/auth/sign-in')
          return
        }

        setLoadingStep('Loading profile...')
        
        // Get user profile to determine role
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        setLoadingStep('Redirecting to dashboard...')
        
        // Wait a bit for better UX
        await new Promise(resolve => setTimeout(resolve, 1000))

        // Redirect based on role
        if (profile?.role === 'admin') {
          router.push('/admin/dashboard')
        } else if (profile?.role === 'artist') {
          router.push('/artist/dashboard')
        } else {
          router.push('/marketplace')
        }
      } catch (error) {
        console.error('Error during redirect:', error)
        router.push('/auth/sign-in')
      }
    }

    redirectUser()
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <Loader2 className="h-16 w-16 text-primary animate-spin" />
            <CheckCircle className="h-6 w-6 text-green-500 absolute -bottom-1 -right-1" />
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-4">Welcome Back!</h1>
        <p className="text-muted-foreground mb-6">
          {loadingStep}
        </p>
        <div className="space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-sm">Authentication successful</span>
          </div>
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="h-4 w-4 text-primary animate-spin" />
            <span className="text-sm">{loadingStep}</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
