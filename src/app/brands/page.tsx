import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { BrandCard } from '@/components/brands/BrandCard'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function BrandsPage() {
  const supabase = createServerComponentClient({ cookies })

  const { data: brands, error } = await supabase
    .from('brands')
    .select(`
      *,
      brand_artists (
        artist_id,
        role
      )
    `)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching brands:', error)
    return <div>Error loading brands</div>
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Brands</h1>
        <Link href="/brands/new">
          <Button>Create New Brand</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {brands.map((brand) => (
          <BrandCard key={brand.id} brand={brand} />
        ))}
      </div>

      {brands.length === 0 && (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-2">No brands found</h2>
          <p className="text-muted-foreground">
            Be the first to create a brand on our platform!
          </p>
        </div>
      )}
    </div>
  )
} 