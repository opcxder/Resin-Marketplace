'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import { useAuth } from '@/contexts/AuthContext'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { ContentContainer } from '@/components/layout/ContentContainer'
import { ArtworkGrid } from '@/components/marketplace/ArtworkGrid'
import { Filters } from '@/components/marketplace/Filters'
import { Pagination } from '@/components/ui/pagination'
import type { Database } from '@/types/supabase'
import type { Artwork } from '@/types/artwork'

type Category = Database['public']['Tables']['artwork_categories']['Row']
type Tag = Database['public']['Tables']['artwork_tags']['Row']

interface FilterState {
  searchQuery?: string
  category?: string
  tags: string[]
  minPrice?: number
  maxPrice?: number
  sortBy: 'newest' | 'popular' | 'price_asc' | 'price_desc'
  style?: string
  medium?: string
}

function MarketplaceContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, profile } = useAuth()
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState<FilterState>(() => ({
    searchQuery: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    tags: searchParams.getAll('tag'),
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    sortBy: (searchParams.get('sortBy') as FilterState['sortBy']) || 'newest',
    style: searchParams.get('style') || undefined,
    medium: searchParams.get('medium') || undefined
  }))

  useEffect(() => {
    loadCategories()
    loadTags()
  }, [])

  useEffect(() => {
    loadArtworks()
  }, [filters, currentPage])

  async function loadCategories() {
    const supabase = createClientClient()
    const { data } = await supabase
      .from('artwork_categories')
      .select()
      .order('name')

    if (data) {
      setCategories(data)
    }
  }

  async function loadTags() {
    const supabase = createClientClient()
    const { data } = await supabase
      .from('artwork_tags')
      .select()
      .order('name')

    if (data) {
      setTags(data)
    }
  }

  async function loadArtworks() {
    setIsLoading(true)
    try {
      const supabase = createClientClient()

      let query = supabase
        .from('artworks')
        .select(`
          *,
          artist_profile:profiles!artist_id(full_name, email),
          artist_details:artists!artist_id(display_name, whatsapp)
        `, { count: 'exact' })
        .eq('status', 'approved')

      // Apply filters
      if (filters.searchQuery) {
        query = query.ilike('title', `%${filters.searchQuery}%`)
      }

      if (filters.category) {
        query = query.eq('category_id', filters.category)
      }

      if (filters.tags.length > 0) {
        query = query.contains('tags', filters.tags)
      }

      if (filters.minPrice !== undefined) {
        query = query.gte('price', filters.minPrice)
      }

      if (filters.maxPrice !== undefined) {
        query = query.lte('price', filters.maxPrice)
      }

      if (filters.style) {
        query = query.eq('style', filters.style)
      }

      if (filters.medium) {
        query = query.eq('medium', filters.medium)
      }

      // Apply sorting
      switch (filters.sortBy) {
        case 'popular':
          query = query.order('views', { ascending: false })
          break
        case 'price_asc':
          query = query.order('price', { ascending: true })
          break
        case 'price_desc':
          query = query.order('price', { ascending: false })
          break
        default:
          query = query.order('created_at', { ascending: false })
      }

      // Add pagination
      const itemsPerPage = 12
      const from = (currentPage - 1) * itemsPerPage
      const to = from + itemsPerPage - 1

      query = query.range(from, to)

      const { data, count, error } = await query

      if (error) throw error

      if (data) {
        // Track artwork views
        data.forEach(artwork => {
          trackArtworkView(artwork.id)
        })

        setArtworks(data.map(artwork => ({
          ...artwork,
          artist: artwork.artist_profile ? {
            id: artwork.artist_id,
            display_name: artwork.artist_details?.display_name || artwork.artist_profile.full_name,
            whatsapp: artwork.artist_details?.whatsapp
          } : null
        })))
        setTotalPages(Math.ceil((count || 0) / itemsPerPage))
      }
    } catch (error) {
      console.error('Error loading artworks:', error)
    } finally {
      setIsLoading(false)
    }
  }

  async function trackArtworkView(artworkId: string) {
    const supabase = createClientClient()
    
    // Increment views
    await supabase
      .rpc('increment_artwork_views', { artwork_id: artworkId })

    // Log activity only if user is logged in
    if (user) {
      await supabase
        .from('user_activity')
        .insert({
          user_id: user.id,
          activity_type: 'view_artwork',
          metadata: { artwork_id: artworkId }
        })
    }
  }

  function handleJoinAsArtist() {
    if (!user) {
      router.push('/auth/register?redirect=/artist/register')
    } else if (profile?.role !== 'artist') {
      router.push('/artist/register')
    }
  }

  return (
    <>
      <Breadcrumb items={[
        { label: 'Marketplace' }
      ]} />
      
      <ContentContainer>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <Filters
              categories={categories}
              tags={tags}
              filters={filters}
              onChange={setFilters}
            />
          </div>
          
          <div className="lg:col-span-3">
            <ArtworkGrid
              artworks={artworks}
              isLoading={isLoading}
            />
            
            {totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </div>
        </div>
      </ContentContainer>
    </>
  )
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MarketplaceContent />
    </Suspense>
  )
}