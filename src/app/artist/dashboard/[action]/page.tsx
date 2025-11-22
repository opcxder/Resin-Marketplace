'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import type { Database } from '@/types/supabase'

type Artwork = Database['public']['Tables']['artworks']['Row']

const formSchema = z.object({
  title: z.string().min(2, {
    message: "Title must be at least 2 characters.",
  }),
  description: z.string().min(50, {
    message: "Description must be at least 50 characters.",
  }),
  price: z.coerce.number().min(1, {
    message: "Price must be at least $1.",
  }),
  images: z.array(z.string()).min(1, {
    message: "At least one image is required.",
  }),
})

export default function ArtworkForm() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const isEditing = params.action === 'edit'

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      images: [],
    },
  })

  useEffect(() => {
    if (isEditing) {
      fetchArtwork()
    }
  }, [params.id])

  async function fetchArtwork() {
    try {
      setIsLoading(true)
      const supabase = createClientClient()

      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!user) {
        router.push('/auth/sign-in')
        return
      }

      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .eq('id', params.id)
        .eq('artist_id', user.id)
        .single()

      if (error) throw error
      if (!data) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Artwork not found",
        })
        router.push('/artist/dashboard')
        return
      }

      form.reset({
        title: data.title,
        description: data.description,
        price: data.price,
        images: data.images,
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load artwork details",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true)
      const supabase = createClientClient()

      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!user) {
        router.push('/auth/sign-in')
        return
      }

      if (isEditing) {
        const { error } = await supabase
          .from('artworks')
          .update({
            title: values.title,
            description: values.description,
            price: values.price,
            images: values.images,
          })
          .eq('id', params.id)
          .eq('artist_id', user.id)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('artworks')
          .insert({
            title: values.title,
            description: values.description,
            price: values.price,
            images: values.images,
            artist_id: user.id,
            status: 'pending',
          })

        if (error) throw error
      }

      toast({
        title: "Success",
        description: isEditing 
          ? "Artwork updated successfully"
          : "Artwork submitted for review",
      })
      router.push('/artist/dashboard')
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save artwork",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading && isEditing) {
    return <div className="container py-10">Loading...</div>
  }

  return (
    <div className="container max-w-2xl py-10">
      <h1 className="text-3xl font-bold mb-8">
        {isEditing ? 'Edit Artwork' : 'Add New Artwork'}
      </h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="Enter artwork title" {...field} />
                </FormControl>
                <FormDescription>
                  A descriptive title for your artwork.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Describe your artwork in detail" 
                    className="min-h-[120px]"
                    {...field} 
                  />
                </FormControl>
                <FormDescription>
                  Include details about materials, dimensions, and inspiration.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price (USD)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min={1}
                    step={0.01}
                    placeholder="Enter price" 
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Set a fair price for your artwork.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="images"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Images</FormLabel>
                <FormControl>
                  <Input 
                    type="file" 
                    accept="image/*"
                    multiple
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || [])
                      const supabase = createClientClient()
                      const imageUrls = []

                      for (const file of files) {
                        const fileExt = file.name.split('.').pop()
                        const fileName = `${Math.random()}.${fileExt}`
                        const { data, error } = await supabase.storage
                          .from('artwork-images')
                          .upload(fileName, file)

                        if (error) {
                          toast({
                            variant: "destructive",
                            title: "Error",
                            description: `Failed to upload ${file.name}`,
                          })
                          continue
                        }

                        const { data: { publicUrl } } = supabase.storage
                          .from('artwork-images')
                          .getPublicUrl(data.path)

                        imageUrls.push(publicUrl)
                      }

                      field.onChange([...field.value, ...imageUrls])
                    }}
                  />
                </FormControl>
                <FormDescription>
                  Upload high-quality images of your artwork.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/artist/dashboard')}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : isEditing ? 'Update Artwork' : 'Submit for Review'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
} 