'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import ArtworkGrid from '@/components/marketplace/ArtworkGrid'
import { useToast } from '@/components/ui/use-toast'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Database } from '@/types/supabase'
import type { Artist, Artwork } from '@/types/artwork'
import { useAuth } from '@/contexts/AuthContext'

export default function ArtistPage() {
  const params = useParams()
  const { toast } = useToast()
  const [artist, setArtist] = useState<Artist | null>(null)
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    fetchArtistAndArtworks()
  }, [params.id])

  async function fetchArtistAndArtworks() {
    try {
      setIsLoading(true)
      const supabase = createClientClient()

      // Fetch artist details with profile information
      const { data: artistData, error: artistError } = await supabase
        .from('artists')
        .select(`
          *,
          profile:profiles(avatar_url, full_name)
        `)
        .eq('id', params.id)
        .single()

      if (artistError) throw artistError

      // Fetch artist's artworks with all required fields
      const { data: artworksData, error: artworksError } = await supabase
        .from('artworks')
        .select(`
          id,
          title,
          description,
          price,
          images,
          status,
          created_at,
          updated_at,
          artist_id,
          rejection_reason,
          views,
          likes,
          featured,
          artist:profiles!artist_id(full_name, email)
        `)
        .eq('artist_id', params.id)
        .eq('status', 'approved')

      if (artworksError) throw artworksError

      // Transform the data to match our interface
      const transformedArtworks = (artworksData || []).map((artwork: any) => ({
        ...artwork,
        rejection_reason: artwork.rejection_reason || null,
        artist: artwork.artist ? {
          id: params.id,
          display_name: artwork.artist.full_name,
          whatsapp: artist?.whatsapp
        } : null
      }))

      setArtist(artistData)
      setArtworks(transformedArtworks)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="container py-10">Loading...</div>
  }

  if (!artist) {
    return (
      <div className="container py-10">
        <h1 className="text-2xl font-bold">Artist Not Found</h1>
        <p className="text-muted-foreground">
          The artist profile you're looking for doesn't exist.
        </p>
      </div>
    )
  }

  return (
    <div className="container py-10">
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
        <Avatar className="w-32 h-32">
          <AvatarImage src={artist.profile?.avatar_url || undefined} alt={artist.display_name} />
          <AvatarFallback>
            {artist.display_name.split(' ').map(n => n[0]).join('')}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <h1 className="text-3xl font-bold mb-4">{artist.display_name}</h1>
          <p className="text-muted-foreground whitespace-pre-wrap mb-6">
            {artist.bio}
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6">Artworks by {artist.display_name}</h2>
        {artworks.length > 0 ? (
          <ArtworkGrid artworks={artworks} />
        ) : (
          <p className="text-muted-foreground">
            This artist hasn't listed any artworks yet.
          </p>
        )}
      </div>
    </div>
  )
} 