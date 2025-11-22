'use client';

import { useEffect, useState } from 'react';
import { createClientClient } from '@/lib/supabase/index';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
}

interface CategoryTagSelectProps {
  selectedCategories: string[];
  selectedTags: string[];
  onChange: (categories: string[], tags: string[]) => void;
}

export function CategoryTagSelect({
  selectedCategories,
  selectedTags,
  onChange,
}: CategoryTagSelectProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategoriesAndTags() {
      try {
        const [categoriesResult, tagsResult] = await Promise.all([
          supabase.from('categories').select('*'),
          supabase.from('tags').select('*'),
        ]);

        if (categoriesResult.error) throw categoriesResult.error;
        if (tagsResult.error) throw tagsResult.error;

        setCategories(categoriesResult.data || []);
        setTags(tagsResult.data || []);
      } catch (error) {
        console.error('Error fetching categories and tags:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategoriesAndTags();
  }, []);

  const handleCategoryToggle = (categoryId: string) => {
    const newCategories = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];
    onChange(newCategories, selectedTags);
  };

  const handleTagToggle = (tagId: string) => {
    const newTags = selectedTags.includes(tagId)
      ? selectedTags.filter(id => id !== tagId)
      : [...selectedTags, tagId];
    onChange(selectedCategories, newTags);
  };

  if (loading) {
    return <div>Loading categories and tags...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Categories</Label>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Badge
              key={category.id}
              variant={selectedCategories.includes(category.id) ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => handleCategoryToggle(category.id)}
            >
              {category.name}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Tags</Label>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge
              key={tag.id}
              variant={selectedTags.includes(tag.id) ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => handleTagToggle(tag.id)}
            >
              {tag.name}
            </Badge>
          ))}
        </div>
      </div>

      {(selectedCategories.length > 0 || selectedTags.length > 0) && (
        <div className="space-y-2">
          <Label>Selected</Label>
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((categoryId) => {
              const category = categories.find(c => c.id === categoryId);
              return (
                <Badge key={categoryId} variant="secondary">
                  {category?.name}
                  <button
                    className="ml-1 hover:text-destructive"
                    onClick={() => handleCategoryToggle(categoryId)}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              );
            })}
            {selectedTags.map((tagId) => {
              const tag = tags.find(t => t.id === tagId);
              return (
                <Badge key={tagId} variant="secondary">
                  {tag?.name}
                  <button
                    className="ml-1 hover:text-destructive"
                    onClick={() => handleTagToggle(tagId)}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
} 