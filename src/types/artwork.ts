import type { Database } from './supabase'

// Base artwork type from database
export type BaseArtwork = Database['public']['Tables']['artworks']['Row']

// Extended artwork type with artist information
export type Artwork = BaseArtwork & {
  artist: {
    id: string
    display_name: string
    whatsapp: string | null
  } | null
}

// Artist type from database with profile information
export type Artist = Database['public']['Tables']['artists']['Row'] & {
  profile?: {
    avatar_url: string | null
    full_name: string | null
  }
}

// Artwork form data type
export type ArtworkFormData = {
  title: string
  description: string
  price: number
  images: string[]
  brand_id?: string
  category_id?: string
}

// Artwork status type
export type ArtworkStatus = 'pending' | 'approved' | 'rejected' | 'sold'

// Artwork with extended artist info for display
export type ArtworkWithArtist = Artwork & {
  artist: {
    id: string
    display_name: string
    whatsapp: string | null
    avatar_url?: string
  } | null
}
