'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/hooks/use-toast'
import { useMessages } from '@/hooks/use-admin-data'
import { MessageSquare, Mail, Clock, Archive, Eye, EyeOff } from 'lucide-react'

type Message = {
  id: string
  created_at: string
  name: string
  email: string
  message: string
  status: 'unread' | 'read' | 'archived'
  admin_notes?: string
}

export default function MessagesPage() {
  const { data: messages, loading, refresh: refreshMessages } = useMessages()

  async function updateMessageStatus(id: string, status: Message['status']) {
    try {
      const { createClientClient } = await import('@/lib/supabase/index')
      const supabase = createClientClient()
      const { error } = await supabase
        .from('messages')
        .update({ status })
        .eq('id', id)

      if (error) throw error
      refreshMessages() // Use the refresh function from the hook
      toast({
        title: 'Success',
        description: 'Message status updated'
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update message status',
        variant: 'destructive'
      })
    }
  }

  const getStatusBadge = (status: Message['status']) => {
    switch (status) {
      case 'unread':
        return <Badge variant="destructive" className="flex items-center gap-1"><EyeOff className="h-3 w-3" />Unread</Badge>
      case 'read':
        return <Badge variant="secondary" className="flex items-center gap-1"><Eye className="h-3 w-3" />Read</Badge>
      case 'archived':
        return <Badge variant="outline" className="flex items-center gap-1"><Archive className="h-3 w-3" />Archived</Badge>
      default:
        return null
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <MessageSquare className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground">Manage user messages and inquiries</p>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-8 w-24" />
                </div>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-3 w-40" />
              </Card>
            ))}
          </div>
        ) : !messages || messages.length === 0 ? (
          <Card className="p-12 text-center">
            <MessageSquare className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Messages Yet</h3>
            <p className="text-muted-foreground mb-4">
              When users send you messages through the contact form, they will appear here.
            </p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Refresh
            </Button>
          </Card>
        ) : (
          messages?.map((message) => (
            <Card key={message.id} className={`p-6 ${message.status === 'unread' ? 'border-l-4 border-l-primary' : ''}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold">{message.name}</h3>
                  </div>
                  {getStatusBadge(message.status)}
                </div>
                <div className="flex gap-2">
                  {message.status === 'unread' && (
                    <Button
                      size="sm"
                      onClick={() => updateMessageStatus(message.id, 'read')}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Mark as Read
                    </Button>
                  )}
                  {message.status !== 'archived' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateMessageStatus(message.id, 'archived')}
                    >
                      <Archive className="h-4 w-4 mr-1" />
                      Archive
                    </Button>
                  )}
                </div>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-muted-foreground mb-1">Email:</p>
                <p className="font-medium">{message.email}</p>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-muted-foreground mb-2">Message:</p>
                <p className="whitespace-pre-wrap">{message.message}</p>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Received: {new Date(message.created_at).toLocaleString()}</span>
              </div>
              
              {message.admin_notes && (
                <div className="mt-4 p-3 bg-muted rounded-md">
                  <p className="text-sm font-medium mb-1">Admin Notes:</p>
                  <p className="text-sm">{message.admin_notes}</p>
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  )
}