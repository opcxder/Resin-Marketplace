import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { BrandArtists } from '@/components/brands/BrandArtists'
import { BrandArtworks } from '@/components/brands/BrandArtworks'
import { BrandVerification } from '@/components/brands/BrandVerification'
import { BrandActivityLog } from '@/components/brands/BrandActivityLog'

export default async function BrandPage({ params }: { params: { slug: string } }) {
  const supabase = createServerComponentClient({ cookies })

  const { data: brand, error: brandError } = await supabase
    .from('brands')
    .select(`
      *,
      brand_artists (
        artist_id,
        role
      )
    `)
    .eq('slug', params.slug)
    .single()

  if (brandError || !brand) {
    notFound()
  }

  const { data: verifications } = await supabase
    .from('brand_verifications')
    .select('*')
    .eq('brand_id', brand.id)
    .order('created_at', { ascending: false })

  const { data: activities } = await supabase
    .from('brand_activity_logs')
    .select(`
      *,
      user:profiles(full_name, avatar_url)
    `)
    .eq('brand_id', brand.id)
    .order('created_at', { ascending: false })

  const { data: { user } } = await supabase.auth.getUser()
  const isOwner = brand.brand_artists.some(
    (ba: { artist_id: string; role: string }) => ba.artist_id === user?.id && ba.role === 'owner'
  )

  return (
    <div className="container mx-auto py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-start gap-6 mb-8">
            {brand.logo_url ? (
              <div className="relative h-24 w-24">
                <Image
                  src={brand.logo_url}
                  alt={brand.name}
                  fill
                  className="rounded-full object-cover"
                />
              </div>
            ) : (
              <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center">
                <span className="text-4xl font-bold">{brand.name[0]}</span>
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold mb-2">{brand.name}</h1>
              <Badge variant={brand.status === 'approved' ? 'default' : 'secondary'}>
                {brand.status}
              </Badge>
              {brand.website_url && (
                <a
                  href={brand.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline block mt-2"
                >
                  Visit Website
                </a>
              )}
            </div>
          </div>

          <div className="prose max-w-none mb-8">
            <h2 className="text-2xl font-semibold mb-4">About</h2>
            <p>{brand.description}</p>
          </div>

          <BrandArtworks brandId={brand.id} />
        </div>

        <div className="space-y-8">
          <BrandArtists
            brandId={brand.id}
            artists={brand.brand_artists}
            isOwner={isOwner}
          />

          <BrandVerification
            brandId={brand.id}
            verifications={verifications || []}
            isOwner={isOwner}
          />

          <BrandActivityLog activities={activities || []} />
        </div>
      </div>
    </div>
  )
} 