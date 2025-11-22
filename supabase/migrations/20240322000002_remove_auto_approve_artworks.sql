-- Remove auto_approve_artworks column from artists table
-- This column was added by mistake and conflicts with the admin approval workflow

ALTER TABLE public.artists DROP COLUMN IF EXISTS auto_approve_artworks;
