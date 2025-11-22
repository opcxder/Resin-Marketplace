-- Add missing fields to profiles table
-- This migration adds the missing fields that are referenced in the code but not in the database schema

-- Add missing fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS name TEXT;

-- Update existing records to have is_active = true by default
UPDATE public.profiles 
SET is_active = TRUE 
WHERE is_active IS NULL;

-- Update name field to match full_name for existing records
UPDATE public.profiles 
SET name = COALESCE(full_name, '') 
WHERE name IS NULL;

-- Create index for better performance on ban status queries
CREATE INDEX IF NOT EXISTS idx_profiles_is_banned ON public.profiles(is_banned);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON public.profiles(is_active);

-- Update the trigger function to handle the new fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, name, email, role, is_active, is_banned)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
        TRUE,
        FALSE
    );
    RETURN NEW;
END;
$$;
