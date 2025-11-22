'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { createClientClient } from '@/lib/supabase/index'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Star, Palette, Instagram, Facebook } from 'lucide-react'
import type { Database } from '@/types/supabase'
import { motion, AnimatePresence } from 'framer-motion'

type Artist = Database['public']['Tables']['artists']['Row'] & {
  artworks_count: number
  instagram?: string
  facebook?: string
}

export function ArtistGrid() {
  const [artists, setArtists] = useState<Artist[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadArtists() {
      const supabase = createClientClient()
      try {
        console.log('Fetching artists...')
        const { data, error } = await supabase
          .from('artists')
          .select(`
            *,
            artworks_count:artworks(count)
          `)
          .order('created_at', { ascending: false })

        if (error) {
          console.error('Supabase error:', error)
          throw error
        }

        console.log('Artists data:', data)

        // Transform the data to match our type
        const transformedData = data.map(artist => ({
          ...artist,
          artworks_count: artist.artworks_count?.[0]?.count || 0
        }))

        console.log('Transformed data:', transformedData)
        setArtists(transformedData)
      } catch (err) {
        console.error('Error loading artists:', err)
        setError(err instanceof Error ? err.message : 'Failed to load artists. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }

    loadArtists()
  }, [])

  const LoadingState = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <Skeleton className="aspect-square" />
          <CardContent className="p-6 space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  const ErrorState = () => (
    <div className="text-center py-12">
      <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Artists</h3>
      <p className="text-gray-600">{error}</p>
    </div>
  )

  const EmptyState = () => (
    <div className="text-center py-12">
      <h3 className="text-xl font-semibold text-gray-900 mb-2">No Artists Found</h3>
      <p className="text-gray-600">
        There are currently no artists available. Please check back later.
      </p>
    </div>
  )

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState />
  if (artists.length === 0) return <EmptyState />

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence mode="wait">
        {artists.map((artist) => (
          <motion.div
            key={artist.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Link href={`/artist/${artist.id}`}>
              <Card className="overflow-hidden group hover:shadow-lg transition-shadow duration-300">
                <div className="relative aspect-square">
                  <Image
                    src={artist.portfolio_images?.[0] || '/images/placeholder-artist.jpg'}
                    alt={artist.display_name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Social Links */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {artist.instagram && (
                      <a
                        href={artist.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white/90 hover:bg-white rounded-full p-2 shadow-md"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Instagram className="h-4 w-4" />
                      </a>
                    )}
                    {artist.facebook && (
                      <a
                        href={artist.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white/90 hover:bg-white rounded-full p-2 shadow-md"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Facebook className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900 group-hover:text-primary mb-1">
                        {artist.display_name}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {artist.bio}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Palette className="h-3 w-3" />
                      {artist.artworks_count} artworks
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
} 