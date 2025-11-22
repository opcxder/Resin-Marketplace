'use client'

import { useState } from 'react'
import Image from 'next/image'
import { X, Upload, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { uploadImages, deleteImage } from '@/lib/image-service'
import { useToast } from '@/components/ui/use-toast'

interface GalleryProps {
  images: string[]
  bucket: string
  onImagesChange: (images: string[]) => void
  maxImages?: number
}

export function Gallery({ 
  images, 
  bucket, 
  onImagesChange, 
  maxImages = 5 
}: GalleryProps) {
  const { toast } = useToast()
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return

    const remainingSlots = maxImages - images.length
    if (remainingSlots <= 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: `Maximum ${maxImages} images allowed`,
      })
      return
    }

    const allowedFiles = Array.from(files).slice(0, remainingSlots)
    const validFiles = allowedFiles.filter(file => 
      file.type.startsWith('image/')
    )

    if (validFiles.length === 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please upload valid image files",
      })
      return
    }

    try {
      setIsUploading(true)
      const urls = await uploadImages(validFiles, bucket)
      onImagesChange([...images, ...urls])
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload images",
      })
    } finally {
      setIsUploading(false)
    }
  }

  async function handleImageDelete(url: string) {
    try {
      await deleteImage(url, bucket)
      onImagesChange(images.filter(image => image !== url))
      toast({
        title: "Success",
        description: "Image deleted successfully",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete image",
      })
    }
  }

  return (
    <div className="space-y-4">
      <div 
        className={`
          border-2 border-dashed rounded-lg p-4
          ${isDragging ? 'border-primary bg-primary/10' : 'border-muted'}
          ${isUploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFileUpload(e.dataTransfer.files)
        }}
      >
        <div className="text-center">
          {isUploading ? (
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <p>Uploading...</p>
            </div>
          ) : (
            <>
              <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-1">
                Drag and drop images here, or click to select
              </p>
              <p className="text-xs text-muted-foreground">
                Maximum {maxImages} images allowed
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
                disabled={isUploading}
              />
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {images.map((url, index) => (
          <div key={url} className="relative group aspect-square">
            <Image
              src={url}
              alt={`Gallery image ${index + 1}`}
              fill
              className="object-cover rounded-lg"
            />
            <Button
              size="icon"
              variant="destructive"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => handleImageDelete(url)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
} 