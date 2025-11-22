'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, Share2 } from 'lucide-react';
import type { Database } from '@/types/supabase';

type Artwork = Database['public']['Tables']['artworks']['Row'];

interface ArtworkCardProps {
  artwork: Artwork;
}

export function ArtworkCard({ artwork }: ArtworkCardProps) {
  return (
    <Card className="overflow-hidden">
      <Link href={`/artwork/${artwork.id}`}>
        <div className="relative aspect-square">
          <Image
            src={artwork.images[0]}
            alt={artwork.title}
            fill
            className="object-cover transition-transform hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      </Link>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Link href={`/artwork/${artwork.id}`}>
              <h3 className="font-semibold hover:text-primary">{artwork.title}</h3>
            </Link>
            <Link href={`/artist/${artwork.artist_id}`}>
              <p className="text-sm text-muted-foreground hover:text-primary">
                Artist Profile
              </p>
            </Link>
          </div>
          <Badge variant="outline">{artwork.status}</Badge>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Heart className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              {artwork.likes || 0}
            </span>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
} 