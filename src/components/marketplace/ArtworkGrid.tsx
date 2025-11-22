'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { createClientClient } from '@/lib/supabase/index'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Heart, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'
import { useMemo, useCallback, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Database } from '@/types/supabase'
import type { Artwork } from '@/types/artwork'

interface ArtworkGridProps {
  artworks?: Artwork[]
  isLoading?: boolean
}

export function ArtworkGrid({ artworks = [], isLoading = false }: ArtworkGridProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [wishlistItems, setWishlistItems] = useState<string[]>([])

  useEffect(() => {
    if (user) {
      loadWishlistItems()
    }
  }, [user])

  async function loadWishlistItems() {
    if (!user?.id) return
    
    const supabase = createClientClient()
    const { data, error } = await supabase
      .from('wishlists')
      .select('artwork_id')
      .eq('user_id', user.id)

    if (error) {
      console.error('Error loading wishlist:', error)
      return
    }

    if (data) {
      setWishlistItems(data.map(item => item.artwork_id))
    }
  }

  const handleWishlist = useCallback(async (artworkId: string) => {
    if (!user) {
      // Redirect to sign-in with return URL
      const currentPath = window.location.pathname
      router.push(`/auth/sign-in?redirectTo=${currentPath}`)
      return
    }

    const supabase = createClientClient()

    // Check if artwork is already in wishlist
    const { data: existing } = await supabase
      .from('wishlists')
      .select()
      .eq('user_id', user.id)
      .eq('artwork_id', artworkId)
      .single()

    if (existing) {
      // Remove from wishlist
      const { error } = await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', user.id)
        .eq('artwork_id', artworkId)

      if (error) {
        toast.error('Failed to remove from wishlist')
        return
      }

      setWishlistItems(prev => prev.filter(id => id !== artworkId))
      toast.success('Removed from wishlist')
    } else {
      // Add to wishlist
      const { error } = await supabase
        .from('wishlists')
        .insert({
          user_id: user.id,
          artwork_id: artworkId
        })

      if (error) {
        toast.error('Failed to add to wishlist')
        return
      }

      setWishlistItems(prev => [...prev, artworkId])
      toast.success('Added to wishlist')
    }
  }, [user, router])

  const getStatusBadge = (status: Artwork['status']) => {
    switch (status) {
      case 'sold':
        return <Badge variant="destructive">Sold</Badge>
      case 'approved':
        return <Badge variant="default" className="bg-primary">Featured</Badge>
      default:
        return null
    }
  }

  const ArtworkCard = useCallback(({ artwork }: { artwork: Artwork }) => (
    <motion.div
      key={artwork.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      layout
    >
      <Link href={`/artwork/${artwork.id}`} className="group">
        <Card className="overflow-hidden border-0 shadow-lg transition-all duration-300 hover:shadow-xl">
          <div className="relative aspect-[4/3]">
            <Image
              src={artwork.images[0] || `/images/placeholder-artwork.jpg`}
              alt={artwork.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Quick actions overlay */}
            <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Button
                variant="secondary"
                size="icon"
                className={`bg-white/90 hover:bg-white rounded-full shadow-md ${
                  wishlistItems.includes(artwork.id) ? 'text-red-500' : ''
                }`}
                onClick={(e) => {
                  e.preventDefault()
                  handleWishlist(artwork.id)
                }}
              >
                <Heart className="h-5 w-5" />
              </Button>
            </div>

            {/* Status badge */}
            {getStatusBadge(artwork.status) && (
              <div className="absolute top-4 left-4">
                {getStatusBadge(artwork.status)}
              </div>
            )}

            {/* View count */}
            <div className="absolute bottom-4 left-4 flex items-center gap-1 text-white text-sm">
              <Eye className="h-4 w-4" />
              <span>{artwork.views.toLocaleString()}</span>
            </div>
          </div>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-medium text-lg text-gray-900 group-hover:text-primary mb-1 line-clamp-1">
                  {artwork.title}
                </h3>
                {artwork.artist && (
                  <Link 
                    href={`/artist/${artwork.artist.id}`}
                    className="text-sm text-gray-600 hover:text-primary line-clamp-1"
                  >
                    by {artwork.artist.display_name}
                  </Link>
                )}
              </div>
              <p className="font-medium text-lg text-gray-900 whitespace-nowrap">
                ${artwork.price.toLocaleString()}
              </p>
            </div>
            <p className="mt-2 text-sm text-gray-600 line-clamp-2">
              {artwork.description}
            </p>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  ), [handleWishlist, wishlistItems])

  const LoadingState = useMemo(() => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {[...Array(6)].map((_, i) => (
        <Card key={i} className="overflow-hidden border-0 shadow-lg">
          <Skeleton className="aspect-[4/3] w-full" />
          <CardContent className="p-6 space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-5 w-1/4" />
          </CardContent>
        </Card>
      ))}
    </div>
  ), [])

  const EmptyState = useMemo(() => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="text-center py-16"
    >
      <h3 className="text-xl font-medium text-gray-900 mb-2">No artworks found</h3>
      <p className="text-gray-600">
        Try adjusting your filters or check back later for new artworks
      </p>
    </motion.div>
  ), [])

  if (isLoading) {
    return LoadingState
  }

  if (artworks.length === 0) {
    return EmptyState
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <AnimatePresence mode="wait">
        {artworks.map((artwork) => (
          <ArtworkCard key={artwork.id} artwork={artwork} />
        ))}
      </AnimatePresence>
    </div>
  )
}

export default ArtworkGrid;
