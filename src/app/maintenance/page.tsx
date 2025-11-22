'use client'

import { useEffect, useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Wrench } from 'lucide-react'

export default function MaintenancePage() {
  const [message, setMessage] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadMaintenanceMessage() {
      const supabase = createClientClient()
      const { data, error } = await supabase
        .from('site_content')
        .select('content')
        .eq('key', 'maintenance_message')
        .single()

      if (error) {
        toast.error('Failed to load maintenance message')
        return
      }

      setMessage(data?.content || 'We are currently performing maintenance on our site. Please check back later.')
      setIsLoading(false)
    }

    loadMaintenanceMessage()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md p-8 text-center">
        <div className="flex justify-center mb-6">
          <Wrench className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-4">Site Maintenance</h1>
        {isLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : (
          <p className="text-muted-foreground mb-6">{message}</p>
        )}
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
        >
          Check Again
        </Button>
      </Card>
    </div>
  )
} 