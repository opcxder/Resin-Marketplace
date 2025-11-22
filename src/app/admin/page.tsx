'use client'

import { useEffect, useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import type { Database } from '@/types/supabase'
import type { Artwork } from '@/types/artwork'

interface Artist {
  id: string
  display_name: string
  bio: string | null
  whatsapp: string | null
  email_notifications: boolean
  portfolio_images: string[]
  created_at: string
  updated_at: string
  banned_at: string | null
}

export default function AdminDashboard() {
  const { toast } = useToast()
  const [pendingArtworks, setPendingArtworks] = useState<Artwork[]>([])
  const [bannedArtists, setBannedArtists] = useState<Artist[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  async function loadDashboardData() {
    const supabase = createClientClient()

    try {
      // Load pending artworks
      const { data: artworks, error: artworksError } = await supabase
        .from('artworks')
        .select(`
          *,
          artist:artists!artist_id(id, display_name)
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (artworksError) throw artworksError
      setPendingArtworks(artworks || [])

      // Load banned artists
      const { data: artists, error: artistsError } = await supabase
        .from('artists')
        .select()
        .eq('is_banned', true)
        .order('banned_at', { ascending: false })

      if (artistsError) throw artistsError
      setBannedArtists(artists || [])
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load dashboard data',
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleArtworkApproval(artworkId: string, status: 'approved' | 'rejected') {
    const supabase = createClientClient()

    try {
      const { error } = await supabase
        .from('artworks')
        .update({ status, reviewed_at: new Date().toISOString() })
        .eq('id', artworkId)

      if (error) throw error

      setPendingArtworks(current =>
        current.filter(artwork => artwork.id !== artworkId)
      )

      toast({
        title: 'Success',
        description: `Artwork ${status === 'approved' ? 'approved' : 'rejected'} successfully`,
      })
    } catch (error) {
      console.error('Error updating artwork status:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update artwork status',
      })
    }
  }

  async function handleArtistBan(artistId: string, shouldBan: boolean) {
    const supabase = createClientClient()

    try {
      const { error } = await supabase
        .from('artists')
        .update({
          is_banned: shouldBan,
          banned_at: shouldBan ? new Date().toISOString() : null,
        })
        .eq('id', artistId)

      if (error) throw error

      if (shouldBan) {
        const { data: artist } = await supabase
          .from('artists')
          .select()
          .eq('id', artistId)
          .single()

        if (artist) {
          setBannedArtists(current => [...current, artist])
        }
      } else {
        setBannedArtists(current =>
          current.filter(artist => artist.id !== artistId)
        )
      }

      toast({
        title: 'Success',
        description: `Artist ${shouldBan ? 'banned' : 'unbanned'} successfully`,
      })
    } catch (error) {
      console.error('Error updating artist ban status:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update artist ban status',
      })
    }
  }

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <Tabs defaultValue="artworks" className="space-y-6">
        <TabsList>
          <TabsTrigger value="artworks">
            Artwork Approval
            {pendingArtworks.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {pendingArtworks.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="artists">
            Artist Management
            {bannedArtists.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {bannedArtists.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="artworks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Artworks</CardTitle>
              <CardDescription>
                Review and approve or reject submitted artworks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Artist</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingArtworks.map(artwork => (
                    <TableRow key={artwork.id}>
                      <TableCell>{artwork.title}</TableCell>
                      <TableCell>{artwork.artist?.display_name}</TableCell>
                      <TableCell>
                        {new Date(artwork.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="space-x-2">
                        <Button
                          size="sm"
                          onClick={() => handleArtworkApproval(artwork.id, 'approved')}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleArtworkApproval(artwork.id, 'rejected')}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {pendingArtworks.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No pending artworks to review
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="artists" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Artist Management</CardTitle>
              <CardDescription>
                Manage artist accounts and handle violations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Banned Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bannedArtists.map(artist => (
                    <TableRow key={artist.id}>
                      <TableCell>{artist.display_name}</TableCell>
                      <TableCell>
                        <Badge variant="destructive">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          Banned
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {artist.banned_at &&
                          new Date(artist.banned_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleArtistBan(artist.id, false)}
                        >
                          Unban Artist
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {bannedArtists.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No banned artists
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}