'use client';

import { useEffect, useState } from 'react';
import { createClientClient } from '@/lib/supabase/index';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

// Update the Category and Tag types to match the database schema
type Category = {
  id: string;
  name: string;
  slug: string;
};

type Tag = {
  id: string;
  name: string;
  slug: string;
};

// Add types for the Supabase response
type CategoryResponse = {
  category: {
    id: string;
    name: string;
    slug: string;
  };
};

type TagResponse = {
  tag: {
    id: string;
    name: string;
    slug: string;
  };
};

interface ArtworkCategoriesProps {
  artworkId: string;
}

export function ArtworkCategories({ artworkId }: ArtworkCategoriesProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategoriesAndTags() {
      try {
        const supabase = createClientClient()
        
        // Fetch categories
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('artwork_categories')
          .select(`
            category:categories (
              id,
              name,
              slug
            )
          `)
          .eq('artwork_id', artworkId);

        if (categoriesError) throw categoriesError;

        // Fetch tags
        const { data: tagsData, error: tagsError } = await supabase
          .from('artwork_tags')
          .select(`
            tag:tags (
              id,
              name,
              slug
            )
          `)
          .eq('artwork_id', artworkId);

        if (tagsError) throw tagsError;

        // Update the data mapping with proper type casting
        setCategories((categoriesData as unknown as CategoryResponse[]).map(item => ({
          id: item.category.id,
          name: item.category.name,
          slug: item.category.slug
        })));

        setTags((tagsData as unknown as TagResponse[]).map(item => ({
          id: item.tag.id,
          name: item.tag.name,
          slug: item.tag.slug
        })));
      } catch (error) {
        console.error('Error fetching categories and tags:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategoriesAndTags();
  }, [artworkId]);

  if (loading) {
    return <div>Loading categories and tags...</div>;
  }

  return (
    <div className="space-y-4">
      {categories.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Categories</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="inline-block"
              >
                <Badge variant="secondary" className="hover:bg-accent">
                  {category.name}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      )}

      {tags.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/tag/${tag.slug}`}
                className="inline-block"
              >
                <Badge variant="outline" className="hover:bg-accent">
                  {tag.name}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 