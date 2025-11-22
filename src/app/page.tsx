'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { createClientClient } from '@/lib/supabase/index'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ArrowRight, Palette, Shield, Users } from 'lucide-react'
import type { Database } from '@/types/supabase'
import Layout from '@/components/layout/Layout'

import type { Artwork } from '@/types/artwork'

type Artist = Database['public']['Tables']['artists']['Row']

export default function HomePage() {
  const [featuredArtworks, setFeaturedArtworks] = useState<Artwork[]>([])
  const [topArtists, setTopArtists] = useState<Artist[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadFeaturedContent()
  }, [])

  async function loadFeaturedContent() {
    try {
      const supabase = createClientClient()

      // Load featured artworks
      const { data: artworks, error: artworksError } = await supabase
        .from('artworks')
        .select(`
          *,
          artist_profile:profiles!artist_id(full_name, email),
          artist_details:artists!artist_id(display_name, whatsapp)
        `)
        .eq('status', 'approved')
        .order('views', { ascending: false })
        .limit(6)

      if (artworksError) throw artworksError

      if (artworks) {
        const transformedArtworks = artworks.map((artwork: any) => ({
          ...artwork,
          artist: artwork.artist_profile ? {
            id: artwork.artist_id,
            display_name: artwork.artist_details?.display_name || artwork.artist_profile.full_name,
            whatsapp: artwork.artist_details?.whatsapp
          } : null
        }))
        setFeaturedArtworks(transformedArtworks)
      }

      // Load top artists
      const { data: artists, error: artistsError } = await supabase
        .from('artists')
        .select()
        .order('rating', { ascending: false })
        .limit(4)

      if (artistsError) throw artistsError

      if (artists) {
        setTopArtists(artists)
      }
    } catch (error) {
      console.error('Error loading featured content:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://picsum.photos/1920/600"
            alt="Hero background"
            fill
            sizes="100vw"
            quality={85}
            className="object-cover brightness-50"
            priority
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Discover Unique Artworks from Talented Artists
            </h1>
            <p className="text-lg text-gray-200 mb-8">
              Connect directly with artists, purchase original pieces, and support the creative community.
            </p>
            <div className="flex gap-4">
              <Button size="lg" asChild>
              <Link href="/marketplace">
                  Explore Marketplace
                </Link>
                </Button>
              <Button size="lg" variant="secondary" className="bg-white/90 hover:bg-white text-primary hover:text-primary font-medium" asChild>
                <Link href="/artist/register">
                  Join as Artist
                </Link>
                </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">Why Choose Martekplace</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow bg-white">
              <div className="w-16 h-16 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
                <Palette className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">Curated Artworks</h3>
              <p className="text-gray-600">
                Discover a carefully curated selection of unique artworks from talented artists worldwide.
              </p>
            </div>
            <div className="text-center p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow bg-white">
              <div className="w-16 h-16 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">Direct Artist Connection</h3>
              <p className="text-gray-600">
                Connect and communicate directly with artists to discuss their work or commission pieces.
              </p>
            </div>
            <div className="text-center p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow bg-white">
              <div className="w-16 h-16 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">Secure Transactions</h3>
              <p className="text-gray-600">
                Shop with confidence knowing that all transactions are secure and protected.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Artworks */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-bold">Featured Artworks</h2>
            <Button variant="ghost" className="group" asChild>
              <Link href="/marketplace" className="flex items-center gap-2">
                View All
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-64 w-full" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArtworks.map(artwork => (
                <Link key={artwork.id} href={`/artwork/${artwork.id}`}>
                  <Card className="overflow-hidden group">
                    <div className="relative aspect-square">
                      <Image
                        src={artwork.images[0] || `https://picsum.photos/800/800?random=${artwork.id}`}
                        alt={artwork.title}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg group-hover:text-primary">
                        {artwork.title}
                      </h3>
                      {artwork.artist && (
                        <p className="text-sm text-gray-600">by {artwork.artist.display_name}</p>
                      )}
                      <p className="mt-2 font-medium">${artwork.price.toLocaleString()}</p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Artists */}
      <section className="py-20 bg-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Featured Artists</h2>
            <Button variant="ghost" className="group text-gray-900" asChild>
              <Link href="/artists" className="flex items-center gap-2">
                View All
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {topArtists.map(artist => (
                <Link key={artist.id} href={`/artist/${artist.id}`}>
                  <Card className="overflow-hidden group">
                    <div className="relative h-48">
                      <Image
                        src={artist.portfolio_images[0] || `https://picsum.photos/400/400?random=${artist.id}`}
                        alt={artist.display_name}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg group-hover:text-primary text-gray-900">
                        {artist.display_name}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {artist.bio}
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-primary rounded-2xl p-12 text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Share Your Art with the World?
          </h2>
            <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
              Join our community of talented artists and start selling your artwork to collectors worldwide.
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/artist/register">
                Get Started
              </Link>
            </Button>
          </div>
        </div>
      </section>

    </Layout>
  )
} 