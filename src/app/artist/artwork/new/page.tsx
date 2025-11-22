'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { createClientClient } from '@/lib/supabase/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import { CategoryTagSelect } from '@/components/artwork/CategoryTagSelect';

export default function NewArtworkPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImages(files);
    setPreviewUrls(files.map(file => URL.createObjectURL(file)));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const formData = new FormData(e.currentTarget);
      const title = formData.get('title') as string;
      const description = formData.get('description') as string;
      const price = parseFloat(formData.get('price') as string);

      const supabase = createClientClient();

      // Upload images to Supabase Storage
      const imageUrls = await Promise.all(
        images.map(async (file) => {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `${user.id}/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('artworks')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('artworks')
            .getPublicUrl(filePath);

          return publicUrl;
        })
      );

      // Create artwork record
      const { data: artwork, error } = await supabase
        .from('artworks')
        .insert({
          title,
          description,
          price,
          images: imageUrls,
          artist_id: user.id,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      // Add categories
      if (selectedCategories.length > 0) {
        const { error: categoriesError } = await supabase
          .from('artwork_categories')
          .insert(
            selectedCategories.map(categoryId => ({
              artwork_id: artwork.id,
              category_id: categoryId,
            }))
          );

        if (categoriesError) throw categoriesError;
      }

      // Add tags
      if (selectedTags.length > 0) {
        const { error: tagsError } = await supabase
          .from('artwork_tags')
          .insert(
            selectedTags.map(tagId => ({
              artwork_id: artwork.id,
              tag_id: tagId,
            }))
          );

        if (tagsError) throw tagsError;
      }

      toast({
        title: 'Success',
        description: 'Your artwork has been submitted for review.',
      });

      router.push('/artist/dashboard');
    } catch (error) {
      console.error('Error uploading artwork:', error);
      toast({
        title: 'Error',
        description: 'Failed to upload artwork. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Add New Artwork</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                required
                placeholder="Enter artwork title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                required
                placeholder="Describe your artwork"
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                name="price"
                type="number"
                required
                min="0"
                step="0.01"
                placeholder="Enter price"
              />
            </div>

            <CategoryTagSelect
              selectedCategories={selectedCategories}
              selectedTags={selectedTags}
              onChange={(categories, tags) => {
                setSelectedCategories(categories);
                setSelectedTags(tags);
              }}
            />

            <div className="space-y-2">
              <Label>Images</Label>
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                required
              />
              {previewUrls.length > 0 && (
                <div className="grid grid-cols-2 gap-4 mt-4">
                  {previewUrls.map((url, index) => (
                    <div key={index} className="relative aspect-square">
                      <img
                        src={url}
                        alt={`Preview ${index + 1}`}
                        className="object-cover rounded-md"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Upload Artwork
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 