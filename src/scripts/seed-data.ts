require('dotenv').config({ path: '.env.local' })
const { createClient } = require('@supabase/supabase-js')
const { User } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables')
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function seedDatabase() {
  try {
    // Validate environment variables
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
    }

    console.log('Starting database cleanup...')

    // Check if users exist and delete them
    const testEmails = [
      'rajguptamars@gmail.com', 
      'rani.roy.queen@gmail.com',
      'featured.artist1@example.com',
      'featured.artist2@example.com'
    ]
    
    for (const email of testEmails) {
      const { data: users } = await supabase.auth.admin.listUsers()
      const existingUser = users.users.find((user: typeof User) => user.email === email)
      
      if (existingUser) {
        console.log(`Deleting existing user: ${email}`)
        await supabase.auth.admin.deleteUser(existingUser.id)
      }
    }

    // Clear existing data
    console.log('Clearing existing data...')
    await supabase.from('artwork_comments').delete().neq('id', 0)
    await supabase.from('artwork_likes').delete().neq('id', 0)
    await supabase.from('artworks').delete().neq('id', 0)
    await supabase.from('brand_artists').delete().neq('id', 0)
    await supabase.from('brands').delete().neq('id', 0)
    await supabase.from('artwork_categories').delete().neq('id', 0)
    await supabase.from('featured_artworks').delete().neq('id', 0)
    await supabase.from('featured_artists').delete().neq('id', 0)
    await supabase.from('marketplace_artworks').delete().neq('id', 0)

    console.log('Creating categories...')
    // Insert categories
    const { data: categories } = await supabase
      .from('artwork_categories')
      .insert([
        { 
          name: 'Digital Art',
          slug: 'digital-art',
          description: 'Digital artwork and illustrations'
        },
        { 
          name: 'Photography',
          slug: 'photography',
          description: 'Professional photography'
        },
        { 
          name: '3D Models',
          slug: '3d-models',
          description: 'Three-dimensional digital models'
        },
        { 
          name: 'Paintings',
          slug: 'paintings',
          description: 'Traditional and digital paintings'
        },
        { 
          name: 'Mixed Media',
          slug: 'mixed-media',
          description: 'Artwork combining multiple mediums'
        }
      ])
      .select()

    console.log('Creating users...')
    // Create regular and brand users
    const { data: regularUser, error: regularError } = await supabase.auth.admin.createUser({
      email: 'rajguptamars@gmail.com',
      password: 'Qwertyuiop',
      user_metadata: {
        full_name: 'Raj Gupta',
        role: 'user'
      }
    })

    const { data: brandUser, error: brandError } = await supabase.auth.admin.createUser({
      email: 'rani.roy.queen@gmail.com',
      password: 'Qwertyuiop',
      user_metadata: {
        full_name: 'Rani Roy',
        role: 'brand'
      }
    })

    // Create featured artists
    const { data: featuredArtist1 } = await supabase.auth.admin.createUser({
      email: 'featured.artist1@example.com',
      password: 'Qwertyuiop',
      user_metadata: {
        full_name: 'Maya Chen',
        role: 'user'
      }
    })

    const { data: featuredArtist2 } = await supabase.auth.admin.createUser({
      email: 'featured.artist2@example.com',
      password: 'Qwertyuiop',
      user_metadata: {
        full_name: 'Alex Rivera',
        role: 'user'
      }
    })

    if (regularError || brandError) {
      console.error('Error creating users:', regularError || brandError)
      return
    }

    console.log('Creating brand...')
    // Create brand
    const { data: brand } = await supabase
      .from('brands')
      .insert({
        name: 'Mars Creative Studio',
        slug: 'mars-creative-studio',
        description: 'A creative studio specializing in digital art and mixed media',
        logo_url: 'https://picsum.photos/200',
        website_url: 'https://example.com',
        status: 'approved'
      })
      .select()
      .single()

    // Link brand to owner
    if (brand && brandUser?.user) {
      await supabase
        .from('brand_artists')
        .insert({
          brand_id: brand.id,
          artist_id: brandUser.user.id,
          role: 'owner'
        })
    }

    console.log('Creating artworks...')
    // Insert artworks
    if (regularUser?.user && categories && featuredArtist1?.user && featuredArtist2?.user) {
      const artworks = [
        {
          title: 'Digital Dreamscape',
          description: 'A surreal digital landscape exploring the boundaries of imagination',
          artist_id: regularUser.user.id,
          brand_id: brand?.id,
          category_id: categories[0].id,
          media_url: 'https://picsum.photos/800/800?random=1',
          thumbnail_url: 'https://picsum.photos/400/400?random=1',
          media_type: 'image',
          status: 'published',
          tags: ['surreal', 'landscape', 'digital'],
          metadata: {
            dimensions: '3000x2000',
            medium: 'Digital',
            year: '2024'
          }
        },
        {
          title: 'Urban Perspectives',
          description: 'Contemporary photography capturing city life',
          artist_id: regularUser.user.id,
          category_id: categories[1].id,
          media_url: 'https://picsum.photos/800/800?random=2',
          thumbnail_url: 'https://picsum.photos/400/400?random=2',
          media_type: 'image',
          status: 'published',
          tags: ['urban', 'photography', 'contemporary'],
          metadata: {
            camera: 'Sony A7III',
            location: 'Downtown',
            year: '2024'
          }
        },
        // Featured artist 1's artwork
        {
          title: 'Neon Dreams',
          description: 'A vibrant exploration of cyberpunk aesthetics',
          artist_id: featuredArtist1.user.id,
          category_id: categories[0].id,
          media_url: 'https://picsum.photos/800/800?random=3',
          thumbnail_url: 'https://picsum.photos/400/400?random=3',
          media_type: 'image',
          status: 'published',
          tags: ['cyberpunk', 'neon', 'digital'],
          metadata: {
            dimensions: '4000x3000',
            medium: 'Digital',
            year: '2024'
          }
        },
        // Featured artist 2's artwork
        {
          title: 'Abstract Reality',
          description: 'A mixed media piece blending traditional and digital techniques',
          artist_id: featuredArtist2.user.id,
          category_id: categories[4].id,
          media_url: 'https://picsum.photos/800/800?random=4',
          thumbnail_url: 'https://picsum.photos/400/400?random=4',
          media_type: 'image',
          status: 'published',
          tags: ['abstract', 'mixed-media', 'contemporary'],
          metadata: {
            dimensions: '2400x2400',
            medium: 'Mixed Media',
            year: '2024'
          }
        }
      ]

      const { data: insertedArtworks } = await supabase
        .from('artworks')
        .insert(artworks)
        .select()

      if (!insertedArtworks || insertedArtworks.length === 0) {
        console.error('Failed to insert artworks')
        return
      }

      console.log('Adding marketplace artworks...')
      const marketplaceArtworks = [
        {
          artwork_id: insertedArtworks[2].id,
          price: 299.99,
          currency: 'USD',
          status: 'available',
          edition_size: 10,
          editions_available: 10
        },
        {
          artwork_id: insertedArtworks[3].id,
          price: 499.99,
          currency: 'USD',
          status: 'available',
          edition_size: 5,
          editions_available: 5
        }
      ]

      await supabase
        .from('marketplace_artworks')
        .insert(marketplaceArtworks)

      console.log('Adding featured artworks...')
      const featuredArtworks = [
        {
          artwork_id: insertedArtworks[2].id,
          featured_at: new Date().toISOString(),
          featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
        },
        {
          artwork_id: insertedArtworks[3].id,
          featured_at: new Date().toISOString(),
          featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]

      await supabase
        .from('featured_artworks')
        .insert(featuredArtworks)

      // Add featured artists
      const featuredArtists = [
        {
          artist_id: featuredArtist1.user.id,
          featured_at: new Date().toISOString(),
          featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          artist_id: featuredArtist2.user.id,
          featured_at: new Date().toISOString(),
          featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]

      await supabase
        .from('featured_artists')
        .insert(featuredArtists)

      console.log('Adding social interactions...')
      // Add some likes and comments
      if (brandUser?.user) {
        await supabase
          .from('artwork_likes')
          .insert([
            {
              artwork_id: insertedArtworks[0].id,
              user_id: brandUser.user.id
            }
          ])

        await supabase
          .from('artwork_comments')
          .insert([
            {
              artwork_id: insertedArtworks[0].id,
              user_id: brandUser.user.id,
              content: 'Absolutely stunning work! The colors are mesmerizing.'
            }
          ])
      }
    }

    console.log('Database seeded successfully!')
  } catch (error) {
    console.error('Error seeding database:', error)
  }
}

seedDatabase().catch(console.error) 