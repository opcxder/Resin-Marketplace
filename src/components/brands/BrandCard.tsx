import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Brand {
  id: string
  name: string
  slug: string
  description: string
  logo_url: string
  website_url: string
  status: 'pending' | 'approved' | 'rejected'
  brand_artists: {
    artist_id: string
    role: 'owner' | 'collaborator' | 'representative'
  }[]
}

interface BrandCardProps {
  brand: Brand
  showActions?: boolean
  onEdit?: () => void
  onDelete?: () => void
}

export function BrandCard({ brand, showActions = false, onEdit, onDelete }: BrandCardProps) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="flex flex-row items-center gap-4">
        {brand.logo_url ? (
          <div className="relative h-16 w-16">
            <Image
              src={brand.logo_url}
              alt={brand.name}
              fill
              className="rounded-full object-cover"
            />
          </div>
        ) : (
          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
            <span className="text-2xl font-bold">{brand.name[0]}</span>
          </div>
        )}
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{brand.name}</h3>
          <Badge variant={brand.status === 'approved' ? 'default' : 'secondary'}>
            {brand.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {brand.description}
        </p>
        {brand.website_url && (
          <a
            href={brand.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline mt-2 block"
          >
            Visit Website
          </a>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Link href={`/brands/${brand.slug}`}>
          <Button variant="ghost">View Details</Button>
        </Link>
        {showActions && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={onEdit}>
              Edit
            </Button>
            <Button variant="destructive" onClick={onDelete}>
              Delete
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  )
} 