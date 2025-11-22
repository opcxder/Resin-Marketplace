-- Function to get dashboard analytics
CREATE OR REPLACE FUNCTION get_dashboard_analytics()
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'totalUsers', (SELECT COUNT(*) FROM profiles),
        'totalArtists', (SELECT COUNT(*) FROM artists),
        'totalArtworks', (SELECT COUNT(*) FROM artworks),
        'monthlySignups', (
            SELECT json_agg(
                json_build_object(
                    'month', to_char(created_at, 'YYYY-MM'),
                    'count', count
                )
            )
            FROM (
                SELECT 
                    date_trunc('month', created_at) as created_at,
                    COUNT(*) as count
                FROM profiles
                WHERE created_at >= NOW() - INTERVAL '12 months'
                GROUP BY date_trunc('month', created_at)
                ORDER BY created_at
            ) monthly_data
        ),
        'monthlySales', (
            SELECT json_agg(
                json_build_object(
                    'month', to_char(created_at, 'YYYY-MM'),
                    'total', total
                )
            )
            FROM (
                SELECT 
                    date_trunc('month', created_at) as created_at,
                    SUM(price) as total
                FROM artworks
                WHERE status = 'approved' 
                AND created_at >= NOW() - INTERVAL '12 months'
                GROUP BY date_trunc('month', created_at)
                ORDER BY created_at
            ) monthly_sales
        )
    ) INTO result;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;