-- Seed admin user
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
VALUES (
    'b60f45c4-e902-4fad-ad48-83ac1d6ca5f0',
    'admin@example.com',
    crypt('admin123', gen_salt('bf')),
    NOW(),
    '{"role": "admin", "full_name": "System Admin"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Seed profiles
INSERT INTO public.profiles (id, full_name, role)
VALUES
    ('b60f45c4-e902-4fad-ad48-83ac1d6ca5f0', 'System Admin', 'admin'),
    ('11111111-1111-1111-1111-111111111111', 'John Artist', 'artist'),
    ('22222222-2222-2222-2222-222222222222', 'Jane Brand', 'brand_owner')
ON CONFLICT (id) DO NOTHING;

-- Seed artwork categories
INSERT INTO public.artwork_categories (id, name, slug, description)
VALUES
    ('33333333-3333-3333-3333-333333333333', 'Digital Art', 'digital-art', 'Digital artwork and illustrations'),
    ('44444444-4444-4444-4444-444444444444', 'Photography', 'photography', 'Professional photography'),
    ('55555555-5555-5555-5555-555555555555', '3D Models', '3d-models', 'Three-dimensional digital models')
ON CONFLICT (id) DO NOTHING;

-- Seed brands
INSERT INTO public.brands (id, name, slug, description, status)
VALUES
    ('66666666-6666-6666-6666-666666666666', 'Creative Studio', 'creative-studio', 'A creative design studio', 'approved'),
    ('77777777-7777-7777-7777-777777777777', 'Digital Arts Co', 'digital-arts-co', 'Digital arts company', 'approved')
ON CONFLICT (id) DO NOTHING;

-- Seed brand_artists
INSERT INTO public.brand_artists (brand_id, artist_id, role)
VALUES
    ('66666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 'owner'),
    ('77777777-7777-7777-7777-777777777777', '11111111-1111-1111-1111-111111111111', 'collaborator')
ON CONFLICT (brand_id, artist_id) DO NOTHING;

-- Seed artworks
INSERT INTO public.artworks (id, title, description, artist_id, brand_id, category_id, media_url, media_type, status, tags)
VALUES
    ('88888888-8888-8888-8888-888888888888', 'Digital Landscape', 'A beautiful digital landscape', '11111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', '33333333-3333-3333-3333-333333333333', 'https://example.com/art1.jpg', 'image', 'published', ARRAY['landscape', 'digital']),
    ('99999999-9999-9999-9999-999999999999', 'Abstract Photography', 'Abstract photo art', '22222222-2222-2222-2222-222222222222', '77777777-7777-7777-7777-777777777777', '44444444-4444-4444-4444-444444444444', 'https://example.com/art2.jpg', 'image', 'published', ARRAY['abstract', 'photography'])
ON CONFLICT (id) DO NOTHING;

-- Seed artwork_likes
INSERT INTO public.artwork_likes (artwork_id, user_id)
VALUES
    ('88888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222'),
    ('99999999-9999-9999-9999-999999999999', '11111111-1111-1111-1111-111111111111')
ON CONFLICT (artwork_id, user_id) DO NOTHING;

-- Seed artwork_comments
INSERT INTO public.artwork_comments (artwork_id, user_id, content)
VALUES
    ('88888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222', 'Amazing work!'),
    ('99999999-9999-9999-9999-999999999999', '11111111-1111-1111-1111-111111111111', 'Beautiful composition')
ON CONFLICT DO NOTHING;

-- Seed admin settings
INSERT INTO public.admin_settings (key, value, description)
VALUES
    ('site_name', '"Martekplace"', 'Name of the platform'),
    ('featured_categories', '["digital-art", "photography"]', 'Featured artwork categories')
ON CONFLICT (key) DO NOTHING;

-- Update sequence values
SELECT setval(pg_get_serial_sequence('artwork_categories', 'id'), (SELECT MAX(id) FROM artwork_categories));
SELECT setval(pg_get_serial_sequence('artworks', 'id'), (SELECT MAX(id) FROM artworks));
SELECT setval(pg_get_serial_sequence('artwork_likes', 'id'), (SELECT MAX(id) FROM artwork_likes));
SELECT setval(pg_get_serial_sequence('artwork_comments', 'id'), (SELECT MAX(id) FROM artwork_comments)); 