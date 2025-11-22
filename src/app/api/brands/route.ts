import { createClientClient } from '@/lib/supabase/index'
import { NextResponse } from 'next/server'
import { z } from 'zod'

// Input validation schemas
const createBrandSchema = z.object({
  name: z.string().min(1, 'Brand name is required').max(100, 'Brand name too long'),
  slug: z.string().min(1, 'Brand slug is required').max(100, 'Brand slug too long'),
  description: z.string().min(1, 'Description is required').max(1000, 'Description too long'),
  logo_url: z.string().url('Invalid logo URL').optional(),
  website_url: z.string().url('Invalid website URL').optional(),
  social_media: z.record(z.string()).optional()
})

// Rate limiting (simple in-memory store - in production use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 10 // 10 requests per window

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const userLimit = rateLimitStore.get(ip)
  
  if (!userLimit || now > userLimit.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW })
    return true
  }
  
  if (userLimit.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false
  }
  
  userLimit.count++
  return true
}

export async function GET(request: Request) {
  try {
    const supabase = createClientClient()
    
    const { data: brands, error } = await supabase
      .from('brands')
      .select(`
        *,
        brand_artists (
          artist_id,
          role
        )
      `)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Database error fetching brands:', error)
      throw error
    }

    return NextResponse.json(brands)
  } catch (error) {
    console.error('Error in GET /api/brands:', error)
    return NextResponse.json(
      { error: 'Failed to fetch brands' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    const supabase = createClientClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user profile to check role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
    }

    // Only allow brand_owner role to create brands
    if (profile.role !== 'brand_owner') {
      return NextResponse.json(
        { error: 'Insufficient permissions. Brand owner role required.' },
        { status: 403 }
      )
    }

    // Parse and validate request body
    let body
    try {
      body = await request.json()
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }

    // Validate input data
    const validationResult = createBrandSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Validation failed', 
          details: validationResult.error.errors 
        },
        { status: 400 }
      )
    }

    const { name, slug, description, logo_url, website_url, social_media } = validationResult.data

    // Check if slug already exists
    const { data: existingBrand } = await supabase
      .from('brands')
      .select('id')
      .eq('slug', slug)
      .single()

    if (existingBrand) {
      return NextResponse.json(
        { error: 'Brand slug already exists' },
        { status: 409 }
      )
    }

    // Create brand using the stored procedure
    const { data, error } = await supabase
      .rpc('create_brand_with_owner', {
        brand_name: name,
        brand_slug: slug,
        brand_description: description,
        brand_logo_url: logo_url,
        brand_website_url: website_url,
        brand_social_media: social_media || {},
        owner_id: session.user.id
      })

    if (error) {
      console.error('Database error creating brand:', error)
      throw error
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error('Error in POST /api/brands:', error)
    return NextResponse.json(
      { error: 'Failed to create brand' },
      { status: 500 }
    )
  }
} 