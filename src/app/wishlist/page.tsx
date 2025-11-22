'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClientClient } from '@/lib/supabase/index'
import ArtworkGrid from '@/components/marketplace/ArtworkGrid'
import type { Database } from '@/types/supabase'
import type { Artwork } from '@/types/artwork'

interface WishlistItem {
  artwork: Artwork
}

export default function WishlistPage() {
  const { user } = useAuth()
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadWishlist()
    }
  }, [user])

  async function loadWishlist() {
    if (!user) return

    setIsLoading(true)
    const supabase = createClientClient()

    const { data, error } = await supabase
      .from('wishlists')
      .select(`
        artwork:artworks(
          *,
          artist_profile:profiles!artist_id(full_name, email),
          artist_details:artists!artist_id(display_name, whatsapp)
        )
      `)
      .eq('user_id', user.id)
      .returns<WishlistItem[]>()

    if (error) {
      console.error('Error loading wishlist:', error)
      return
    }

    if (data) {
      const validArtworks = data
        .map(item => item.artwork)
        .filter((artwork): artwork is Artwork => artwork !== null)
      setArtworks(validArtworks.map((artwork: any) => ({
        ...artwork,
        artist: artwork.artist_profile ? {
          id: artwork.artist_id,
          display_name: artwork.artist_details?.display_name || artwork.artist_profile.full_name,
          whatsapp: artwork.artist_details?.whatsapp
        } : null
      })))
    }

    setIsLoading(false)
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Wishlist</h1>
        <p className="text-gray-600">Please sign in to view your wishlist.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>
      <ArtworkGrid artworks={artworks} isLoading={isLoading} />
    </div>
  )
} 