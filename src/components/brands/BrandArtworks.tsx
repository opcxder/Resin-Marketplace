import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Image from 'next/image'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

interface BrandArtworksProps {
  brandId: string
}

export async function BrandArtworks({ brandId }: BrandArtworksProps) {
  const supabase = createServerComponentClient({ cookies })

  const { data: artworks, error } = await supabase
    .from('artworks')
    .select(`
      *,
      artists (
        id,
        name
      )
    `)
    .eq('brand_id', brandId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching artworks:', error)
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Artworks</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {artworks.map((artwork) => (
            <Link
              key={artwork.id}
              href={`/artwork/${artwork.id}`}
              className="group"
            >
              <div className="relative aspect-square rounded-lg overflow-hidden">
                <Image
                  src={artwork.images[0]}
                  alt={artwork.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                  <div className="text-white text-center p-4">
                    <h3 className="font-semibold">{artwork.title}</h3>
                    <p className="text-sm">
                      by {artwork.artists?.display_name}
                    </p>
                    <Badge className="mt-2">
                      ${artwork.price.toFixed(2)}
                    </Badge>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {artworks.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">
            No artworks available for this brand yet.
          </p>
        )}
      </CardContent>
    </Card>
  )
} 