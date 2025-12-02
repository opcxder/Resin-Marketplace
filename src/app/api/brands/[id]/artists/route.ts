import { createClientClient } from '@/lib/supabase/index'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createClientClient()
    
    // Fetch brand artists (artist_id + role)
    const { data: brandArtists, error: brandArtistsError } = await supabase
      .from('brand_artists')
      .select('artist_id, role')
      .eq('brand_id', params.id)

    if (brandArtistsError) throw brandArtistsError

    const artistIds = (brandArtists || []).map(a => a.artist_id)

    // Fetch artist details separately (artists table is 1:1 with profiles by id)
    const { data: artists, error: artistsError } = await supabase
      .from('artists')
      .select('id, display_name, bio, portfolio_images')
      .in('id', artistIds.length ? artistIds : ['00000000-0000-0000-0000-000000000000'])

    if (artistsError) throw artistsError

    // Merge results to match expected shape
    const merged = (brandArtists || []).map(ba => ({
      artist_id: ba.artist_id,
      role: ba.role,
      artists: (artists || []).find(ar => ar.id === ba.artist_id) || {
        id: ba.artist_id,
        display_name: '',
        bio: '',
        portfolio_images: []
      }
    }))

    return NextResponse.json(merged)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch brand artists' },
      { status: 500 }
    )
  }
}

export async function POST(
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
        { error: 'Unauthorized - Only brand owners can add artists' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { artist_id, role } = body

    const { data, error } = await supabase
      .from('brand_artists')
      .insert({
        brand_id: params.id,
        artist_id,
        role
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to add artist to brand' },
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
        { error: 'Unauthorized - Only brand owners can remove artists' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const artist_id = searchParams.get('artist_id')

    if (!artist_id) {
      return NextResponse.json(
        { error: 'Artist ID is required' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('brand_artists')
      .delete()
      .eq('brand_id', params.id)
      .eq('artist_id', artist_id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to remove artist from brand' },
      { status: 500 }
    )
  }
}