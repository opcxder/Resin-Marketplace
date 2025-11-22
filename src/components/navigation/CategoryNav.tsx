'use client';

import { useEffect, useState } from 'react';
import { createClientClient } from '@/lib/supabase/index';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
  artwork_count: number;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
  artwork_count: number;
}

export function CategoryNav() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategoriesAndTags() {
      try {
        const supabase = createClientClient()
        
        // Fetch top categories by artwork count
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('categories')
          .select(`
            *,
            artwork_count:artwork_categories(count)
          `)
          .order('artwork_count', { ascending: false })
          .limit(5);

        if (categoriesError) throw categoriesError;

        // Fetch top tags by artwork count
        const { data: tagsData, error: tagsError } = await supabase
          .from('tags')
          .select(`
            *,
            artwork_count:artwork_tags(count)
          `)
          .order('artwork_count', { ascending: false })
          .limit(5);

        if (tagsError) throw tagsError;

        setCategories(categoriesData.map(c => ({
          ...c,
          artwork_count: c.artwork_count[0].count
        })));
        setTags(tagsData.map(t => ({
          ...t,
          artwork_count: t.artwork_count[0].count
        })));
      } catch (error) {
        console.error('Error fetching categories and tags:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategoriesAndTags();
  }, []);

  if (loading) {
    return null;
  }

  return (
    <div className="flex items-center gap-4">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2">
            Categories
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          {categories.map((category) => (
            <DropdownMenuItem key={category.id} asChild>
              <Link href={`/category/${category.slug}`} className="flex items-center justify-between">
                <span>{category.name}</span>
                <Badge variant="secondary" className="ml-2">
                  {category.artwork_count}
                </Badge>
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem asChild>
            <Link href="/browse" className="text-primary">
              View all categories
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2">
            Tags
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          {tags.map((tag) => (
            <DropdownMenuItem key={tag.id} asChild>
              <Link href={`/tag/${tag.slug}`} className="flex items-center justify-between">
                <span>#{tag.name}</span>
                <Badge variant="secondary" className="ml-2">
                  {tag.artwork_count}
                </Badge>
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem asChild>
            <Link href="/browse" className="text-primary">
              View all tags
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
} 