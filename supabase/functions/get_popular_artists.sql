-- Function to get popular artists
CREATE OR REPLACE FUNCTION get_popular_artists()
RETURNS TABLE (
    id UUID,
    name TEXT,
    total_views BIGINT,
    total_likes BIGINT,
    total_artworks BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        a.id,
        a.display_name as name,
        COALESCE(SUM(aw.views), 0) as total_views,
        COALESCE(SUM(aw.likes), 0) as total_likes,
        COUNT(aw.id) as total_artworks
    FROM artists a
    LEFT JOIN artworks aw ON a.id = aw.artist_id AND aw.status = 'approved'
    GROUP BY a.id, a.display_name
    ORDER BY total_views DESC, total_likes DESC
    LIMIT 10;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
