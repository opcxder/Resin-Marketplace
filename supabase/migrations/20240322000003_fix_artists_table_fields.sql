-- Fix artists table to match TypeScript types and add missing fields
-- This migration ensures the artists table has all the fields referenced in the code

-- Add missing fields to artists table
ALTER TABLE public.artists 
ADD COLUMN IF NOT EXISTS whatsapp_notifications BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS profile_visibility BOOLEAN DEFAULT TRUE;

-- Update existing records to have default values
UPDATE public.artists 
SET whatsapp_notifications = FALSE 
WHERE whatsapp_notifications IS NULL;

UPDATE public.artists 
SET profile_visibility = TRUE 
WHERE profile_visibility IS NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_artists_whatsapp_notifications ON public.artists(whatsapp_notifications);
CREATE INDEX IF NOT EXISTS idx_artists_profile_visibility ON public.artists(profile_visibility);
CREATE INDEX IF NOT EXISTS idx_artists_email_notifications ON public.artists(email_notifications);

-- Add foreign key constraints for data integrity
ALTER TABLE public.artworks 
ADD CONSTRAINT fk_artworks_artist_id 
FOREIGN KEY (artist_id) REFERENCES public.artists(id) ON DELETE CASCADE;

ALTER TABLE public.artworks 
ADD CONSTRAINT fk_artworks_brand_id 
FOREIGN KEY (brand_id) REFERENCES public.brands(id) ON DELETE SET NULL;

ALTER TABLE public.artworks 
ADD CONSTRAINT fk_artworks_category_id 
FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;

-- Add foreign key constraints for wishlists
ALTER TABLE public.wishlists 
ADD CONSTRAINT fk_wishlists_user_id 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.wishlists 
ADD CONSTRAINT fk_wishlists_artwork_id 
FOREIGN KEY (artwork_id) REFERENCES public.artworks(id) ON DELETE CASCADE;

-- Add foreign key constraints for brand_artists
ALTER TABLE public.brand_artists 
ADD CONSTRAINT fk_brand_artists_brand_id 
FOREIGN KEY (brand_id) REFERENCES public.brands(id) ON DELETE CASCADE;

ALTER TABLE public.brand_artists 
ADD CONSTRAINT fk_brand_artists_artist_id 
FOREIGN KEY (artist_id) REFERENCES public.artists(id) ON DELETE CASCADE;

-- Add foreign key constraints for artwork_category_mappings
ALTER TABLE public.artwork_category_mappings 
ADD CONSTRAINT fk_artwork_category_mappings_artwork_id 
FOREIGN KEY (artwork_id) REFERENCES public.artworks(id) ON DELETE CASCADE;

ALTER TABLE public.artwork_category_mappings 
ADD CONSTRAINT fk_artwork_category_mappings_category_id 
FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;

-- Add foreign key constraints for artwork_tag_mappings
ALTER TABLE public.artwork_tag_mappings 
ADD CONSTRAINT fk_artwork_tag_mappings_artwork_id 
FOREIGN KEY (artwork_id) REFERENCES public.artworks(id) ON DELETE CASCADE;

ALTER TABLE public.artwork_tag_mappings 
ADD CONSTRAINT fk_artwork_tag_mappings_tag_id 
FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON DELETE CASCADE;

-- Add foreign key constraints for user_activity
ALTER TABLE public.user_activity 
ADD CONSTRAINT fk_user_activity_user_id 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- Add foreign key constraints for reviews
ALTER TABLE public.reviews 
ADD CONSTRAINT fk_reviews_user_id 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.reviews 
ADD CONSTRAINT fk_reviews_artwork_id 
FOREIGN KEY (artwork_id) REFERENCES public.artworks(id) ON DELETE CASCADE;

-- Add foreign key constraints for ban_logs
ALTER TABLE public.ban_logs 
ADD CONSTRAINT fk_ban_logs_user_id 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.ban_logs 
ADD CONSTRAINT fk_ban_logs_admin_id 
FOREIGN KEY (admin_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- Add foreign key constraints for content_approvals
ALTER TABLE public.content_approvals 
ADD CONSTRAINT fk_content_approvals_admin_id 
FOREIGN KEY (admin_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.content_approvals 
ADD CONSTRAINT fk_content_approvals_artwork_id 
FOREIGN KEY (artwork_id) REFERENCES public.artworks(id) ON DELETE CASCADE;

-- Add foreign key constraints for messages
ALTER TABLE public.messages 
ADD CONSTRAINT fk_messages_sender_id 
FOREIGN KEY (sender_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.messages 
ADD CONSTRAINT fk_messages_recipient_id 
FOREIGN KEY (recipient_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- Add foreign key constraints for notifications
ALTER TABLE public.notifications 
ADD CONSTRAINT fk_notifications_user_id 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- Add foreign key constraints for site_settings
ALTER TABLE public.site_settings 
ADD CONSTRAINT fk_site_settings_updated_by 
FOREIGN KEY (updated_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
