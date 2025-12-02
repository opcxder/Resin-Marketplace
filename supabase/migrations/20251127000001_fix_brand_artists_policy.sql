-- Fix RLS policy on brand_artists to properly enforce ownership on inserts/updates
-- Adds WITH CHECK clause mirroring USING to ensure only brand owners can create/update rows

DROP POLICY IF EXISTS "Brand owners can manage artists" ON public.brand_artists;

CREATE POLICY "Brand owners can manage artists"
ON public.brand_artists
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.brand_artists ba
    WHERE ba.brand_id = public.brand_artists.brand_id
      AND ba.artist_id = auth.uid()
      AND ba.role = 'owner'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.brand_artists ba
    WHERE ba.brand_id = public.brand_artists.brand_id
      AND ba.artist_id = auth.uid()
      AND ba.role = 'owner'
  )
);