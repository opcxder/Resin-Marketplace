'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClientClient } from '@/lib/supabase/index';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import { ArtworkCard } from '@/components/artwork/ArtworkCard';
import type { Database } from '@/types/supabase';

import type { Artwork } from '@/types/artwork'

interface Tag {
  id: string;
  name: string;
  slug: string;
  description: string;
}

// Add type for the Supabase response
type ArtworkResponse = {
  artwork: Artwork;
};

export default function TagPage() {
  const params = useParams();
  const { toast } = useToast();
  const [tag, setTag] = useState<Tag | null>(null);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTagAndArtworks() {
      try {
        // Fetch tag details
        const supabase = createClientClient();
        const { data: tagData, error: tagError } = await supabase
          .from('tags')
          .select('*')
          .eq('slug', params.slug)
          .single();

        if (tagError) throw tagError;

        // Fetch artworks with this tag
        const { data: artworksData, error: artworksError } = await supabase
          .from('artwork_tags')
          .select(`
            artwork:artworks (
              id,
              title,
              description,
              price,
              images,
              artist_id,
              status,
              created_at,
              updated_at,
              rejection_reason,
              views,
              likes,
              featured,
              artist:artists!artist_id(id, display_name, whatsapp)
            )
          `)
          .eq('tag_id', tagData.id)
          .eq('artwork.status', 'approved');

        if (artworksError) throw artworksError;

        setTag(tagData);
        setArtworks((artworksData as unknown as ArtworkResponse[]).map(item => ({
          ...item.artwork,
          artist: item.artwork.artist ? {
            id: item.artwork.artist.id,
            display_name: item.artwork.artist.display_name,
            whatsapp: item.artwork.artist.whatsapp
          } : null
        })));
      } catch (error) {
        console.error('Error fetching tag and artworks:', error);
        toast({
          title: 'Error',
          description: 'Failed to load tag. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    }

    fetchTagAndArtworks();
  }, [params.slug, toast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!tag) {
    return (
      <div className="text-center py-10">
        <h1 className="text-2xl font-bold">Tag not found</h1>
        <p className="text-muted-foreground mt-2">
          The tag you're looking for doesn't exist or has been removed.
        </p>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">#{tag.name}</h1>
          <p className="text-muted-foreground mt-2">{tag.description}</p>
        </div>

        {artworks.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-muted-foreground">
              No artworks found with this tag yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {artworks.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 