-- Function to increment artwork views
CREATE OR REPLACE FUNCTION increment_artwork_views(artwork_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE artworks 
    SET views = views + 1 
    WHERE id = artwork_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
