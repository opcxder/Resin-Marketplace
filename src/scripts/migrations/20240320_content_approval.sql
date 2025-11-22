-- Create content_approvals table
CREATE TABLE IF NOT EXISTS public.content_approvals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content_type TEXT NOT NULL CHECK (content_type IN ('category', 'tag', 'artist_profile', 'artwork')),
  content_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  review_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(content_type, content_id)
);

-- Enable Row Level Security
ALTER TABLE public.content_approvals ENABLE ROW LEVEL SECURITY;

-- Create policies for content_approvals
CREATE POLICY "Content approvals are viewable by everyone"
  ON public.content_approvals FOR SELECT
  USING (true);

CREATE POLICY "Users can create content approvals"
  ON public.content_approvals FOR INSERT
  WITH CHECK (auth.uid() = submitted_by);

CREATE POLICY "Admins can update content approvals"
  ON public.content_approvals FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_content_approval_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for content_approvals
CREATE TRIGGER handle_content_approval_updated_at
  BEFORE UPDATE ON public.content_approvals
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_content_approval_updated_at();

-- Create function to handle content approval
CREATE OR REPLACE FUNCTION public.handle_content_approval()
RETURNS TRIGGER AS $$
BEGIN
  -- If content is approved, update the corresponding table
  IF NEW.status = 'approved' THEN
    CASE NEW.content_type
      WHEN 'category' THEN
        UPDATE public.categories SET status = 'active' WHERE id = NEW.content_id;
      WHEN 'tag' THEN
        UPDATE public.tags SET status = 'active' WHERE id = NEW.content_id;
      WHEN 'artist_profile' THEN
        UPDATE public.artists SET status = 'active' WHERE id = NEW.content_id;
      WHEN 'artwork' THEN
        UPDATE public.artworks SET status = 'approved' WHERE id = NEW.content_id;
    END CASE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for content approval
CREATE TRIGGER handle_content_approval
  AFTER UPDATE ON public.content_approvals
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_content_approval(); 