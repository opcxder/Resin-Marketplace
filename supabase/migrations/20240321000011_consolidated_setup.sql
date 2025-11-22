-- Martekplace Consolidated Database Setup
-- This migration sets up the complete database schema in the correct order

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT CHECK (role IN ('admin', 'artist', 'brand_owner', 'user')) DEFAULT 'user',
    email TEXT UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" 
    ON profiles FOR SELECT 
    USING (true);

CREATE POLICY "Users can insert their own profile" 
    ON profiles FOR INSERT 
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
    ON profiles FOR UPDATE 
    USING (auth.uid() = id);

-- Create trigger function for handling user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'user')
    );
    RETURN NEW;
END;
$$;

-- Create trigger for handling new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Create brands table
CREATE TABLE IF NOT EXISTS public.brands (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    logo_url TEXT,
    website_url TEXT,
    social_media JSONB DEFAULT '{}'::jsonb,
    social_media_verified BOOLEAN DEFAULT FALSE,
    social_media_connections JSONB DEFAULT '{}'::jsonb,
    status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create brand_artists table
CREATE TABLE IF NOT EXISTS public.brand_artists (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
    artist_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    role TEXT CHECK (role IN ('owner', 'collaborator')) DEFAULT 'collaborator',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(brand_id, artist_id)
);

-- Create brand_verifications table
CREATE TABLE IF NOT EXISTS public.brand_verifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
    status TEXT CHECK (status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
    verification_type TEXT CHECK (verification_type IN ('email', 'phone', 'document', 'social')),
    verification_data JSONB NOT NULL,
    verified_by UUID REFERENCES profiles(id),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create brand_activity_logs table
CREATE TABLE IF NOT EXISTS public.brand_activity_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id),
    action TEXT NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create artwork categories table
CREATE TABLE IF NOT EXISTS public.artwork_categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create artwork tags table
CREATE TABLE IF NOT EXISTS public.artwork_tags (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create artists table
CREATE TABLE IF NOT EXISTS public.artists (
    id UUID REFERENCES profiles(id) PRIMARY KEY,
    display_name TEXT NOT NULL,
    bio TEXT,
    whatsapp TEXT,
    instagram TEXT,
    facebook TEXT,
    website TEXT,
    email_notifications BOOLEAN DEFAULT true,
    portfolio_images TEXT[] DEFAULT '{}',
    rating DECIMAL(3,2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create artworks table
CREATE TABLE IF NOT EXISTS public.artworks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    images TEXT[] NOT NULL,
    artist_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
    category_id UUID REFERENCES artwork_categories(id),
    status TEXT CHECK (status IN ('pending', 'approved', 'rejected', 'sold')) DEFAULT 'pending',
    rejection_reason TEXT,
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create artwork_category_mappings table
CREATE TABLE IF NOT EXISTS public.artwork_category_mappings (
    artwork_id UUID REFERENCES artworks(id) ON DELETE CASCADE,
    category_id UUID REFERENCES artwork_categories(id) ON DELETE CASCADE,
    PRIMARY KEY (artwork_id, category_id)
);

-- Create artwork_tag_mappings table
CREATE TABLE IF NOT EXISTS public.artwork_tag_mappings (
    artwork_id UUID REFERENCES artworks(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES artwork_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (artwork_id, tag_id)
);

-- Create artwork_likes table
CREATE TABLE IF NOT EXISTS public.artwork_likes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    artwork_id UUID REFERENCES artworks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(artwork_id, user_id)
);

-- Create artwork_comments table
CREATE TABLE IF NOT EXISTS public.artwork_comments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    artwork_id UUID REFERENCES artworks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    parent_id UUID REFERENCES artwork_comments(id) ON DELETE CASCADE,
    status TEXT CHECK (status IN ('active', 'hidden', 'deleted')) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create wishlists table
CREATE TABLE IF NOT EXISTS public.wishlists (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    artwork_id UUID REFERENCES artworks(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, artwork_id)
);

-- Create reviews table
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    artwork_id UUID REFERENCES artworks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(artwork_id, user_id)
);

-- Create user_activity table
CREATE TABLE IF NOT EXISTS public.user_activity (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create site_settings table
CREATE TABLE IF NOT EXISTS public.site_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    maintenance_mode BOOLEAN DEFAULT false,
    site_title TEXT DEFAULT 'Martekplace',
    site_description TEXT DEFAULT 'Your marketplace for art and creativity',
    contact_email TEXT,
    social_links JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create content_approvals table
CREATE TABLE IF NOT EXISTS public.content_approvals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    content_type TEXT CHECK (content_type IN ('category', 'tag', 'artist_profile', 'artwork')) NOT NULL,
    content_id UUID NOT NULL,
    status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    submitted_by UUID REFERENCES profiles(id) ON DELETE CASCADE,
    reviewed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    review_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create site_content table
CREATE TABLE IF NOT EXISTS public.site_content (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    content_type TEXT CHECK (content_type IN ('page', 'section', 'announcement')) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT CHECK (status IN ('unread', 'read', 'archived')) DEFAULT 'unread',
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create artist_ban_logs table
CREATE TABLE IF NOT EXISTS public.artist_ban_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    artist_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    banned_by UUID REFERENCES profiles(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    artworks_removed TEXT[] DEFAULT '{}',
    status TEXT CHECK (status IN ('active', 'lifted')) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE artwork_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE artwork_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE artworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE artwork_category_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE artwork_tag_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE artwork_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE artwork_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE artist_ban_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for brands
CREATE POLICY "Brands are viewable by everyone when approved"
    ON brands FOR SELECT
    USING (status = 'approved');

CREATE POLICY "Brand owners can view their pending/rejected brands"
    ON brands FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM brand_artists
            WHERE brand_id = id
            AND artist_id = auth.uid()
            AND role = 'owner'
        )
    );

CREATE POLICY "Artists can create brands"
    ON brands FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('artist', 'brand_owner')
        )
    );

CREATE POLICY "Brand owners can update their brands"
    ON brands FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM brand_artists
            WHERE brand_id = id
            AND artist_id = auth.uid()
            AND role = 'owner'
        )
    );

-- Create RLS policies for brand_artists
CREATE POLICY "Brand artists are viewable by everyone"
    ON brand_artists FOR SELECT
    USING (true);

CREATE POLICY "Brand owners can manage artists"
    ON brand_artists FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM brand_artists ba
            WHERE ba.brand_id = brand_id
            AND ba.artist_id = auth.uid()
            AND ba.role = 'owner'
        )
    );

-- Create RLS policies for artworks
CREATE POLICY "Published artworks are viewable by everyone"
    ON artworks FOR SELECT
    USING (status = 'approved');

CREATE POLICY "Users can view their own draft artworks"
    ON artworks FOR SELECT
    USING (artist_id = auth.uid());

CREATE POLICY "Artists can create artworks"
    ON artworks FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('artist', 'brand_owner')
        )
    );

CREATE POLICY "Artists can update their own artworks"
    ON artworks FOR UPDATE
    USING (artist_id = auth.uid());

CREATE POLICY "Artists can delete their own artworks"
    ON artworks FOR DELETE
    USING (artist_id = auth.uid());

-- Create RLS policies for artwork categories
CREATE POLICY "Artwork categories are viewable by everyone"
    ON artwork_categories FOR SELECT
    USING (true);

CREATE POLICY "Only admins can manage artwork categories"
    ON artwork_categories FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Create RLS policies for artwork tags
CREATE POLICY "Artwork tags are viewable by everyone"
    ON artwork_tags FOR SELECT
    USING (true);

CREATE POLICY "Only admins can manage artwork tags"
    ON artwork_tags FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Create RLS policies for artists
CREATE POLICY "Artists are viewable by everyone"
    ON artists FOR SELECT
    USING (true);

CREATE POLICY "Users can create their own artist profile"
    ON artists FOR INSERT
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own artist profile"
    ON artists FOR UPDATE
    USING (auth.uid() = id);

-- Create RLS policies for artwork likes
CREATE POLICY "Likes are viewable by everyone"
    ON artwork_likes FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can manage their likes"
    ON artwork_likes FOR ALL
    USING (user_id = auth.uid());

-- Create RLS policies for artwork comments
CREATE POLICY "Active comments are viewable by everyone"
    ON artwork_comments FOR SELECT
    USING (status = 'active');

CREATE POLICY "Users can create comments"
    ON artwork_comments FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own comments"
    ON artwork_comments FOR UPDATE
    USING (user_id = auth.uid());

-- Create RLS policies for wishlists
CREATE POLICY "Users can view their own wishlist"
    ON wishlists FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can manage their own wishlist"
    ON wishlists FOR ALL
    USING (user_id = auth.uid());

-- Create RLS policies for reviews
CREATE POLICY "Reviews are viewable by everyone"
    ON reviews FOR SELECT
    USING (true);

CREATE POLICY "Users can create reviews"
    ON reviews FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own reviews"
    ON reviews FOR UPDATE
    USING (user_id = auth.uid());

-- Create RLS policies for user_activity
CREATE POLICY "Users can view their own activity"
    ON user_activity FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can create their own activity"
    ON user_activity FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- Create RLS policies for site_settings
CREATE POLICY "Site settings are viewable by everyone"
    ON site_settings FOR SELECT
    USING (true);

CREATE POLICY "Only admins can manage site settings"
    ON site_settings FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Create RLS policies for content_approvals
CREATE POLICY "Users can view their own content approvals"
    ON content_approvals FOR SELECT
    USING (submitted_by = auth.uid());

CREATE POLICY "Admins can view all content approvals"
    ON content_approvals FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

CREATE POLICY "Users can create content approvals"
    ON content_approvals FOR INSERT
    WITH CHECK (submitted_by = auth.uid());

CREATE POLICY "Admins can update content approvals"
    ON content_approvals FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Create RLS policies for site_content
CREATE POLICY "Active site content is viewable by everyone"
    ON site_content FOR SELECT
    USING (is_active = true);

CREATE POLICY "Only admins can manage site content"
    ON site_content FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Create RLS policies for messages
CREATE POLICY "Only admins can view messages"
    ON messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

CREATE POLICY "Anyone can create messages"
    ON messages FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Only admins can update messages"
    ON messages FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Create RLS policies for artist_ban_logs
CREATE POLICY "Only admins can view ban logs"
    ON artist_ban_logs FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

CREATE POLICY "Only admins can create ban logs"
    ON artist_ban_logs FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Create functions
CREATE OR REPLACE FUNCTION update_artwork_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE artworks
        SET likes = likes + 1
        WHERE id = NEW.artwork_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE artworks
        SET likes = likes - 1
        WHERE id = OLD.artwork_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for likes count
DROP TRIGGER IF EXISTS update_artwork_likes_count ON artwork_likes;
CREATE TRIGGER update_artwork_likes_count
    AFTER INSERT OR DELETE ON artwork_likes
    FOR EACH ROW
    EXECUTE FUNCTION update_artwork_counts();

-- Create function to log brand activity
CREATE OR REPLACE FUNCTION log_brand_activity()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO brand_activity_logs (
        brand_id,
        user_id,
        action,
        details
    ) VALUES (
        NEW.id,
        auth.uid(),
        TG_OP,
        CASE
            WHEN TG_OP = 'INSERT' THEN row_to_json(NEW)
            WHEN TG_OP = 'UPDATE' THEN jsonb_build_object(
                'old', row_to_json(OLD),
                'new', row_to_json(NEW)
            )
            WHEN TG_OP = 'DELETE' THEN row_to_json(OLD)
        END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for brand activity logging
DROP TRIGGER IF EXISTS brand_activity_log_trigger ON brands;
CREATE TRIGGER brand_activity_log_trigger
    AFTER INSERT OR UPDATE OR DELETE ON brands
    FOR EACH ROW
    EXECUTE FUNCTION log_brand_activity();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_brands_updated_at
    BEFORE UPDATE ON brands
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_artists_updated_at
    BEFORE UPDATE ON artists
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_artworks_updated_at
    BEFORE UPDATE ON artworks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_settings_updated_at
    BEFORE UPDATE ON site_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default data
INSERT INTO public.site_settings (maintenance_mode, site_title, site_description, contact_email)
VALUES (false, 'Martekplace', 'Your marketplace for art and creativity', 'contact@martekplace.com')
ON CONFLICT DO NOTHING;

-- Insert default categories
INSERT INTO public.artwork_categories (name, slug, description) VALUES
('Painting', 'painting', 'Traditional and digital paintings'),
('Photography', 'photography', 'Photographic artworks'),
('Digital Art', 'digital-art', 'Digital illustrations and designs'),
('Sculpture', 'sculpture', 'Three-dimensional artworks'),
('Mixed Media', 'mixed-media', 'Artworks combining multiple mediums')
ON CONFLICT (slug) DO NOTHING;

-- Insert default tags
INSERT INTO public.artwork_tags (name, slug, description) VALUES
('Abstract', 'abstract', 'Abstract art pieces'),
('Realistic', 'realistic', 'Realistic and representational art'),
('Modern', 'modern', 'Modern art styles'),
('Contemporary', 'contemporary', 'Contemporary art pieces'),
('Vintage', 'vintage', 'Vintage and retro styles')
ON CONFLICT (slug) DO NOTHING;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
