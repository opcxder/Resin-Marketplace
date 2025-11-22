import { createClientClient } from '@/lib/supabase/index'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createClientClient()
    
    const { data: brand, error } = await supabase
      .from('brands')
      .select(`
        *,
        brand_artists (
          artist_id,
          role
        )
      `)
      .eq('id', params.id)
      .single()

    if (error) throw error

    return NextResponse.json(brand)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch brand' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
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

    // Check if user is brand owner
    const { data: brandArtist, error: brandArtistError } = await supabase
      .from('brand_artists')
      .select('role')
      .eq('brand_id', params.id)
      .eq('artist_id', session.user.id)
      .single()

    if (brandArtistError || !brandArtist || brandArtist.role !== 'owner') {
      return NextResponse.json(
        { error: 'Unauthorized - Only brand owners can update brands' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, slug, description, logo_url, website_url, social_media } = body

    const { data, error } = await supabase
      .from('brands')
      .update({
        name,
        slug,
        description,
        logo_url,
        website_url,
        social_media,
        updated_at: new Date().toISOString()
      })
      .eq('id', params.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update brand' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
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

    // Check if user is brand owner
    const { data: brandArtist, error: brandArtistError } = await supabase
      .from('brand_artists')
      .select('role')
      .eq('brand_id', params.id)
      .eq('artist_id', session.user.id)
      .single()

    if (brandArtistError || !brandArtist || brandArtist.role !== 'owner') {
      return NextResponse.json(
        { error: 'Unauthorized - Only brand owners can delete brands' },
        { status: 403 }
      )
    }

    const { error } = await supabase
      .from('brands')
      .delete()
      .eq('id', params.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete brand' },
      { status: 500 }
    )
  }
} 