'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { BackButton } from '@/components/ui/back-button'
import { MessageCircle, Heart, Share2 } from 'lucide-react'
import type { Database } from '@/types/supabase'
import type { Artwork } from '@/types/artwork'
import { toast } from 'sonner'
import { ArtworkCategories } from '@/components/artwork/ArtworkCategories'
import { ReviewForm } from '@/components/artwork/ReviewForm'
import { ReviewList } from '@/components/artwork/ReviewList'
import { useAuth } from '@/contexts/AuthContext'


export default function ArtworkPage() {
  const { id } = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [artwork, setArtwork] = useState<Artwork | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isInWishlist, setIsInWishlist] = useState(false)

  useEffect(() => {
    async function loadArtwork() {
      const supabase = createClientClient()
      try {
        // Load artwork with artist details
        const { data, error } = await supabase
          .from('artworks')
          .select(`
            *,
            artist_profile:profiles!artist_id(full_name, email),
            artist_details:artists!artist_id(display_name, whatsapp)
          `)
          .eq('id', id)
          .single()

        if (error) throw error
        
        // Transform the data to match our interface
        const transformedArtwork = {
          ...data,
          artist: data.artist_profile ? {
            id: data.artist_id,
            display_name: data.artist_details?.display_name || data.artist_profile.full_name,
            whatsapp: data.artist_details?.whatsapp
          } : null
        }
        
        setArtwork(transformedArtwork)

        // Track view
        await supabase.rpc('increment_artwork_views', { artwork_id: id })

        // Check if in wishlist
        if (user) {
          const { data: wishlist } = await supabase
            .from('wishlists')
            .select()
            .eq('user_id', user.id)
            .eq('artwork_id', id)
            .single()

          setIsInWishlist(!!wishlist)
        }
      } catch (error) {
        console.error('Error fetching artwork:', error)
        toast.error('Failed to load artwork. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }

    loadArtwork()
  }, [id, user])

  const handleContactArtist = () => {
    if (!artwork?.artist?.whatsapp) return

    const whatsappUrl = `https://wa.me/${artwork.artist.whatsapp}?text=Hi, I'm interested in your artwork "${artwork.title}"`
    window.open(whatsappUrl, '_blank')
  }

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: artwork?.title,
          text: `Check out this artwork: ${artwork?.title}`,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        toast.success('Link copied to clipboard')
      }
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  const handleWishlist = async () => {
    if (!user) {
      router.push(`/auth/sign-in?redirectTo=/artwork/${id}`)
      return
    }

    const supabase = createClientClient()

    if (isInWishlist) {
      // Remove from wishlist
      const { error } = await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', user.id)
        .eq('artwork_id', id)

      if (error) {
        toast.error('Failed to remove from wishlist')
        return
      }

      setIsInWishlist(false)
      toast.success('Removed from wishlist')
    } else {
      // Add to wishlist
      const { error } = await supabase
        .from('wishlists')
        .insert({
          user_id: user.id,
          artwork_id: id
        })

      if (error) {
        toast.error('Failed to add to wishlist')
        return
      }

      setIsInWishlist(true)
      toast.success('Added to wishlist')
    }
  }

  if (isLoading) {
    return (
      <div className="container py-8">
        <BackButton />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </div>
    )
  }

  if (!artwork) {
    return (
      <div className="container py-8">
        <BackButton />
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold">Artwork not found</h2>
          <p className="mt-2 text-muted-foreground">
            The artwork you're looking for doesn't exist or has been removed.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <BackButton />
      <div className="grid gap-8 md:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square">
            <Image
              src={artwork.images[currentImageIndex]}
              alt={artwork.title}
              fill
              className="object-cover rounded-lg"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          {artwork.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {artwork.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`relative aspect-square overflow-hidden rounded-md ${
                    currentImageIndex === index ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${artwork.title} ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Artwork Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{artwork.title}</h1>
            {artwork.artist && (
              <Link 
                href={`/artist/${artwork.artist.id}`}
                className="text-lg text-muted-foreground hover:text-primary"
              >
                by {artwork.artist.display_name}
              </Link>
            )}
          </div>

          <ArtworkCategories artworkId={artwork.id} />

          <div className="space-y-2">
            <h2 className="text-2xl font-semibold">${artwork.price.toLocaleString()}</h2>
            <p className="text-muted-foreground">
              Contact the artist to discuss pricing and availability
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Description</h2>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {artwork.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            {artwork.artist?.whatsapp && (
              <Button 
                size="lg" 
                className="flex-1"
                onClick={handleContactArtist}
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Contact Artist
              </Button>
            )}
            <Button 
              variant="outline" 
              size="lg"
              onClick={handleWishlist}
              className={isInWishlist ? 'text-red-500' : ''}
            >
              <Heart className="mr-2 h-4 w-4" />
              {isInWishlist ? 'Saved' : 'Save'}
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={handleShare}
            >
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          </div>

          {/* Reviews Section */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Reviews & Ratings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <ReviewList artworkId={artwork.id} />
              {user ? (
                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
                  <ReviewForm 
                    artworkId={artwork.id}
                    onSuccess={() => {
                      // Refresh the reviews list
                      const reviewList = document.querySelector('div')
                      if (reviewList) {
                        reviewList.scrollIntoView({ behavior: 'smooth' })
                      }
                    }}
                  />
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  Please{' '}
                  <Link href="/auth" className="text-primary hover:underline">
                    sign in
                  </Link>{' '}
                  to leave a review
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}