import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

interface Artist {
  id: string
  display_name: string
  bio: string
  portfolio_images: string[]
}

interface BrandArtist {
  artist_id: string
  role: 'owner' | 'collaborator' | 'representative'
  artists: Artist
}

interface BrandArtistsProps {
  brandId: string
  artists: BrandArtist[]
  isOwner: boolean
}

export function BrandArtists({ brandId, artists, isOwner }: BrandArtistsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>Artists</span>
          {isOwner && (
            <Button variant="outline" size="sm">
              Add Artist
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {artists.map((brandArtist) => (
          <div key={brandArtist.artist_id} className="flex items-center gap-4">
            <Avatar>
              <AvatarImage
                src={brandArtist.artists.portfolio_images[0]}
                alt={brandArtist.artists.display_name}
              />
              <AvatarFallback>
                {brandArtist.artists.display_name[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Link
                href={`/artist/${brandArtist.artists.id}`}
                className="font-medium hover:underline"
              >
                {brandArtist.artists.display_name}
              </Link>
              <Badge variant="secondary" className="ml-2">
                {brandArtist.role}
              </Badge>
            </div>
          </div>
        ))}
        {artists.length === 0 && (
          <p className="text-sm text-muted-foreground text-center">
            No artists associated with this brand yet.
          </p>
        )}
      </CardContent>
    </Card>
  )
} 