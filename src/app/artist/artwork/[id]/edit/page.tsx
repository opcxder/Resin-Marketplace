'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { createClientClient } from '@/lib/supabase/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { CategoryTagSelect } from '@/components/artwork/CategoryTagSelect';

interface Artwork {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  status: string;
}

export default function EditArtworkPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    async function fetchArtwork() {
      try {
        const supabase = createClientClient()
        
        // Fetch artwork details
        const { data: artworkData, error: artworkError } = await supabase
          .from('artworks')
          .select('*')
          .eq('id', params.id)
          .single();

        if (artworkError) throw artworkError;

        // Fetch artwork categories
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('artwork_categories')
          .select('category_id')
          .eq('artwork_id', params.id);

        if (categoriesError) throw categoriesError;

        // Fetch artwork tags
        const { data: tagsData, error: tagsError } = await supabase
          .from('artwork_tags')
          .select('tag_id')
          .eq('artwork_id', params.id);

        if (tagsError) throw tagsError;

        setArtwork(artworkData);
        setSelectedCategories(categoriesData.map(c => c.category_id));
        setSelectedTags(tagsData.map(t => t.tag_id));
      } catch (error) {
        console.error('Error fetching artwork:', error);
        toast({
          title: 'Error',
          description: 'Failed to load artwork. Please try again.',
          variant: 'destructive',
        });
      }
    }

    fetchArtwork();
  }, [params.id, toast]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setNewImages(files);
    setPreviewUrls(files.map(file => URL.createObjectURL(file)));
  };

  const handleDeleteImage = async (imageUrl: string) => {
    if (!artwork) return;

    try {
      // Extract file path from URL
      const filePath = imageUrl.split('/').slice(-2).join('/');
      
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('artworks')
        .remove([filePath]);

      if (storageError) throw storageError;

      // Update artwork record
      const updatedImages = artwork.images.filter(img => img !== imageUrl);
      const { error: updateError } = await supabase
        .from('artworks')
        .update({ images: updatedImages })
        .eq('id', artwork.id);

      if (updateError) throw updateError;

      setArtwork({ ...artwork, images: updatedImages });
      toast({
        title: 'Success',
        description: 'Image deleted successfully.',
      });
    } catch (error) {
      console.error('Error deleting image:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete image. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !artwork) return;

    setLoading(true);
    try {
      const formData = new FormData(e.currentTarget);
      const title = formData.get('title') as string;
      const description = formData.get('description') as string;
      const price = parseFloat(formData.get('price') as string);

      // Upload new images
      const newImageUrls = await Promise.all(
        newImages.map(async (file) => {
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

      // Update artwork record
      const { error: updateError } = await supabase
        .from('artworks')
        .update({
          title,
          description,
          price,
          images: [...artwork.images, ...newImageUrls],
        })
        .eq('id', artwork.id);

      if (updateError) throw updateError;

      // Update categories
      const { error: categoriesError } = await supabase
        .from('artwork_categories')
        .delete()
        .eq('artwork_id', artwork.id);

      if (categoriesError) throw categoriesError;

      if (selectedCategories.length > 0) {
        const { error: insertCategoriesError } = await supabase
          .from('artwork_categories')
          .insert(
            selectedCategories.map(categoryId => ({
              artwork_id: artwork.id,
              category_id: categoryId,
            }))
          );

        if (insertCategoriesError) throw insertCategoriesError;
      }

      // Update tags
      const { error: tagsError } = await supabase
        .from('artwork_tags')
        .delete()
        .eq('artwork_id', artwork.id);

      if (tagsError) throw tagsError;

      if (selectedTags.length > 0) {
        const { error: insertTagsError } = await supabase
          .from('artwork_tags')
          .insert(
            selectedTags.map(tagId => ({
              artwork_id: artwork.id,
              tag_id: tagId,
            }))
          );

        if (insertTagsError) throw insertTagsError;
      }

      toast({
        title: 'Success',
        description: 'Artwork updated successfully.',
      });

      router.push('/artist/dashboard');
    } catch (error) {
      console.error('Error updating artwork:', error);
      toast({
        title: 'Error',
        description: 'Failed to update artwork. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!artwork) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Edit Artwork</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                required
                defaultValue={artwork.title}
                placeholder="Enter artwork title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                required
                defaultValue={artwork.description}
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
                defaultValue={artwork.price}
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
              <Label>Current Images</Label>
              <div className="grid grid-cols-2 gap-4">
                {artwork.images.map((url, index) => (
                  <div key={index} className="relative aspect-square group">
                    <Image
                      src={url}
                      alt={`Artwork ${index + 1}`}
                      fill
                      className="object-cover rounded-md"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(url)}
                      className="absolute top-2 right-2 p-2 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Add New Images</Label>
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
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
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 