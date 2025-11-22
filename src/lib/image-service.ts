import { createClientClient } from './supabase/index'
import imageCompression from 'browser-image-compression'

interface ImageUploadOptions {
  maxSizeMB?: number
  maxWidthOrHeight?: number
  quality?: number
}

const defaultOptions: ImageUploadOptions = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
  quality: 0.8
}

const MAX_FILE_SIZE_MB = 5
const COMPRESSION_OPTIONS = {
  maxSizeMB: MAX_FILE_SIZE_MB,
  maxWidthOrHeight: 1920,
  useWebWorker: true
}

export async function uploadImages(
  files: File[],
  bucket: string,
  options: ImageUploadOptions = defaultOptions
): Promise<string[]> {
  // Input validation
  if (!files || !Array.isArray(files) || files.length === 0) {
    throw new Error('Valid files array is required')
  }
  
  if (!bucket || typeof bucket !== 'string') {
    throw new Error('Valid bucket name is required')
  }

  const supabase = createClientClient()

  try {
    // Process files in parallel for better performance
    const uploadPromises = files.map(async (file) => {
      // Validate individual file
      if (!file || !file.type.startsWith('image/')) {
        throw new Error(`Invalid file: ${file?.name || 'unknown'}`)
      }

      // Compress image before upload
      const compressedFile = await imageCompression(file, {
        maxSizeMB: options.maxSizeMB!,
        maxWidthOrHeight: options.maxWidthOrHeight!,
        useWebWorker: true,
        initialQuality: options.quality!
      })

      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(fileName, compressedFile)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path)

      return publicUrl
    })

    // Wait for all uploads to complete
    const urls = await Promise.all(uploadPromises)
    return urls
  } catch (error) {
    console.error('Error uploading images:', error)
    throw error
  }
}

export async function uploadImage(file: File, bucket: string): Promise<string> {
  // Input validation
  if (!file) {
    throw new Error('File is required')
  }
  
  if (!bucket || typeof bucket !== 'string') {
    throw new Error('Valid bucket name is required')
  }

  // Validate file type
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image')
  }

  // Validate file size
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    try {
      // Compress image
      file = await imageCompression(file, COMPRESSION_OPTIONS)
    } catch (error) {
      console.error('Error compressing image:', error)
      throw new Error('Failed to compress image')
    }
  }

  try {
    const supabase = createClientClient()
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path)

    return publicUrl
  } catch (error) {
    console.error('Error uploading image:', error)
    throw error // Preserve original error
  }
}

export async function deleteImage(url: string, bucket: string): Promise<void> {
  // Input validation
  if (!url || typeof url !== 'string') {
    throw new Error('Valid URL is required')
  }
  
  if (!bucket || typeof bucket !== 'string') {
    throw new Error('Valid bucket name is required')
  }

  try {
    const supabase = createClientClient()
    const path = url.split(`${bucket}/`)[1]
    
    if (!path) {
      throw new Error('Invalid image URL format')
    }

    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])

    if (error) throw error
  } catch (error) {
    console.error('Error deleting image:', error)
    throw error // Preserve original error
  }
}

export async function optimizeImage(file: File): Promise<File> {
  try {
    return await imageCompression(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true
    })
  } catch (error) {
    console.error('Error optimizing image:', error)
    throw error
  }
}

export function getImageUrl(url: string, options?: {
  width?: number
  height?: number
  quality?: number
  format?: 'auto' | 'webp' | 'avif'
}): string {
  const params = new URLSearchParams()

  if (options?.width) {
    params.set('width', options.width.toString())
  }

  if (options?.height) {
    params.set('height', options.height.toString())
  }

  if (options?.quality) {
    params.set('quality', options.quality.toString())
  }

  if (options?.format) {
    params.set('format', options.format)
  }

  const queryString = params.toString()
  return queryString ? `${url}?${queryString}` : url
}

export function preloadImage(url: string): void {
  // Only run in browser environment
  if (typeof document === 'undefined') return
  
  const link = document.createElement('link')
  link.rel = 'preload'
  link.as = 'image'
  link.href = url
  document.head.appendChild(link)
}

export function lazyLoadImage(
  url: string,
  options?: {
    width?: number
    height?: number
    quality?: number
    format?: 'auto' | 'webp' | 'avif'
  }
): string {
  // Generate a tiny placeholder
  const placeholderUrl = getImageUrl(url, {
    width: 10,
    height: 10,
    quality: 10,
    format: 'auto'
  })

  // Preload the full image
  preloadImage(getImageUrl(url, options))

  return placeholderUrl
} 