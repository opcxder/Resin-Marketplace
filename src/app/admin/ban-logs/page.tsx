'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'
import { useBanLogs } from '@/hooks/use-admin-data'
import { createClientClient } from '@/lib/supabase/index'
import { Shield, UserX, Clock, CheckCircle } from 'lucide-react'

type BanLog = {
  id: string
  created_at: string
  artist_id: string
  banned_by: string
  reason: string
  artworks_removed: string[]
  status: 'active' | 'lifted'
  artist: {
    display_name: string
  }
  admin: {
    email: string
  }
}

export default function BanLogsPage() {
  const { data: banLogs, loading, refresh: refreshBanLogs } = useBanLogs()


  async function liftBan(artistId: string, banLogId: string) {
    try {
      const supabase = createClientClient()
      
      // Update user ban status in profiles table
      const { error: userError } = await supabase
        .from('profiles')
        .update({ is_banned: false })
        .eq('id', artistId)

      if (userError) throw userError

      // Update ban log status
      const { error: logError } = await supabase
        .from('artist_ban_logs')
        .update({ status: 'lifted' })
        .eq('id', banLogId)

      if (logError) throw logError

      refreshBanLogs()
      toast({
        title: 'Success',
        description: 'Artist ban has been lifted'
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to lift ban',
        variant: 'destructive'
      })
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Artist Ban Logs</h1>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading ban logs...</p>
          </div>
        ) : !banLogs || banLogs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No ban logs found.</p>
            <p className="text-sm text-muted-foreground mt-2">
              This is a good sign - no artists have been banned yet.
            </p>
          </div>
        ) : (
          banLogs?.map((log) => (
            <Card key={log.id} className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold">
                    {log.artist?.full_name || 'Unknown Artist'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Banned by: {log.admin?.email || 'Unknown Admin'}
                  </p>
                </div>
                {log.status === 'active' && (
                  <Button
                    size="sm"
                    onClick={() => liftBan(log.artist_id, log.id)}
                  >
                    Lift Ban
                  </Button>
                )}
              </div>
              <p className="mb-2">Reason: {log.reason}</p>
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-2">Removed Artworks:</h4>
                {log.artworks_removed.length > 0 ? (
                  <ul className="list-disc list-inside text-sm text-muted-foreground">
                    {log.artworks_removed.map((artworkId: string) => (
                      <li key={artworkId}>{artworkId}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No artworks were removed</p>
                )}
              </div>
              <div className="mt-4 text-sm text-muted-foreground">
                <p>Status: {log.status}</p>
                <p>Date: {new Date(log.created_at).toLocaleString()}</p>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}