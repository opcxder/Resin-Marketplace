'use client';

import { useEffect, useState } from 'react';
import { createClientClient } from '@/lib/supabase/index';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  artwork_count: number;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
  description: string;
  artwork_count: number;
}

export default function BrowsePage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategoriesAndTags() {
      try {
        const supabase = createClientClient()
        
        // Fetch categories with artwork counts
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('artwork_categories')
          .select(`
            *,
            artwork_count:artworks(count)
          `)
          .order('name');

        if (categoriesError) throw categoriesError;

        // Fetch tags with artwork counts
        const { data: tagsData, error: tagsError } = await supabase
          .from('artwork_tags')
          .select(`
            *,
            artwork_count:artworks(count)
          `)
          .order('name');

        if (tagsError) throw tagsError;

        setCategories(categoriesData.map(c => ({
          ...c,
          artwork_count: c.artwork_count?.[0]?.count || 0
        })));
        setTags(tagsData.map(t => ({
          ...t,
          artwork_count: t.artwork_count?.[0]?.count || 0
        })));
      } catch (error) {
        console.error('Error fetching categories and tags:', error);
        toast({
          title: 'Error',
          description: 'Failed to load categories and tags. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    }

    fetchCategoriesAndTags();
  }, [toast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="space-y-12">
        <section>
          <h2 className="text-2xl font-bold mb-6">Categories</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link key={category.id} href={`/category/${category.slug}`}>
                <Card className="h-full hover:bg-accent/50 transition-colors">
                  <CardHeader>
                    <CardTitle>{category.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">
                      {category.description}
                    </p>
                    <Badge variant="secondary">
                      {category.artwork_count} {category.artwork_count === 1 ? 'artwork' : 'artworks'}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-6">Tags</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tags.map((tag) => (
              <Link key={tag.id} href={`/tag/${tag.slug}`}>
                <Card className="h-full hover:bg-accent/50 transition-colors">
                  <CardHeader>
                    <CardTitle>#{tag.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">
                      {tag.description}
                    </p>
                    <Badge variant="secondary">
                      {tag.artwork_count} {tag.artwork_count === 1 ? 'artwork' : 'artworks'}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
} 