export interface Database {
  public: {
    Tables: {
      artists: {
        Row: {
          id: string
          display_name: string
          bio: string | null
          whatsapp: string | null
          instagram: string | null
          facebook: string | null
          website: string | null
          email_notifications: boolean
          whatsapp_notifications: boolean
          profile_visibility: boolean
          portfolio_images: string[]
          rating: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['artists']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['artists']['Insert']>
      }
      artworks: {
        Row: {
          id: string
          title: string
          description: string
          price: number
          images: string[]
          artist_id: string
          brand_id: string | null
          category_id: string | null
          status: 'pending' | 'approved' | 'rejected' | 'sold'
          rejection_reason: string | null
          views: number
          likes: number
          featured: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['artworks']['Row'], 'id' | 'created_at' | 'updated_at' | 'views' | 'likes' | 'featured'>
        Update: Partial<Database['public']['Tables']['artworks']['Insert']>
      }
      wishlists: {
        Row: {
          id: string
          user_id: string
          artwork_id: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['wishlists']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['wishlists']['Insert']>
      }
      artwork_categories: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['artwork_categories']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['artwork_categories']['Insert']>
      }
      artwork_tags: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['artwork_tags']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['artwork_tags']['Insert']>
      }
      artwork_category_mappings: {
        Row: {
          artwork_id: string
          category_id: string
        }
        Insert: Database['public']['Tables']['artwork_category_mappings']['Row']
        Update: Partial<Database['public']['Tables']['artwork_category_mappings']['Row']>
      }
      artwork_tag_mappings: {
        Row: {
          artwork_id: string
          tag_id: string
        }
        Insert: Database['public']['Tables']['artwork_tag_mappings']['Row']
        Update: Partial<Database['public']['Tables']['artwork_tag_mappings']['Row']>
      }
      profiles: {
        Row: {
          id: string
          full_name: string | null
          name: string | null
          avatar_url: string | null
          role: 'admin' | 'artist' | 'brand_owner' | 'user'
          email: string | null
          is_banned: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      user_activity: {
        Row: {
          id: string
          user_id: string
          activity_type: string
          metadata: Record<string, any>
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['user_activity']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['user_activity']['Insert']>
      }
      site_settings: {
        Row: {
          id: string
          maintenance_mode: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['site_settings']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['site_settings']['Insert']>
      }
      brands: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          logo_url: string | null
          website_url: string | null
          social_media: Record<string, any>
          social_media_verified: boolean
          social_media_connections: Record<string, any>
          status: 'pending' | 'approved' | 'rejected'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['brands']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['brands']['Insert']>
      }
      brand_artists: {
        Row: {
          id: string
          brand_id: string
          artist_id: string
          role: 'owner' | 'collaborator'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['brand_artists']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['brand_artists']['Insert']>
      }
      reviews: {
        Row: {
          id: string;
          artwork_id: string;
          user_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          artwork_id: string;
          user_id: string;
          rating: number;
          comment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          artwork_id?: string;
          user_id?: string;
          rating?: number;
          comment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['categories']['Insert']>;
      };
      tags: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['tags']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['tags']['Insert']>;
      };
      artwork_comments: {
        Row: {
          id: string;
          artwork_id: string;
          user_id: string;
          content: string;
          parent_id: string | null;
          status: 'active' | 'hidden' | 'deleted';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['artwork_comments']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['artwork_comments']['Insert']>;
      };
      artwork_likes: {
        Row: {
          id: string;
          artwork_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['artwork_likes']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['artwork_likes']['Insert']>;
      };
      content_approvals: {
        Row: {
          id: string;
          content_type: 'category' | 'tag' | 'artist_profile' | 'artwork';
          content_id: string;
          status: 'pending' | 'approved' | 'rejected';
          submitted_by: string;
          reviewed_by: string | null;
          review_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['content_approvals']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['content_approvals']['Insert']>;
      };
      site_content: {
        Row: {
          id: string;
          key: string;
          title: string;
          content: string;
          content_type: 'page' | 'section' | 'announcement';
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['site_content']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['site_content']['Insert']>;
      };
      messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          message: string;
          status: 'unread' | 'read' | 'archived';
          admin_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['messages']['Insert']>;
      };
      artist_ban_logs: {
        Row: {
          id: string;
          artist_id: string;
          banned_by: string;
          reason: string;
          artworks_removed: string[];
          status: 'active' | 'lifted';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['artist_ban_logs']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['artist_ban_logs']['Insert']>;
      };
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_dashboard_analytics: {
        Args: Record<string, never>
        Returns: {
          totalUsers: number
          totalArtists: number
          totalArtworks: number
          monthlySignups: Array<{
            month: string
            count: number
          }>
          monthlySales: Array<{
            month: string
            total: number
          }>
        }
      }
      get_artist_portfolio: {
        Args: { artist_id: string }
        Returns: {
          artist: Database['public']['Tables']['artists']['Row']
          artworks: Array<Database['public']['Tables']['artworks']['Row']>
        }
      }
      get_user_engagement_metrics: {
        Args: { start_date?: string }
        Returns: {
          total_active_users: number
          new_users: number
          total_artworks: number
          total_wishlists: number
          avg_session_duration: number
          daily_active_users: Array<{
            date: string
            users: number
          }>
        }
      }
      get_artist_metrics: {
        Args: { artist_id: string; start_date?: string }
        Returns: {
          total_artworks: number
          total_views: number
          total_likes: number
          total_wishlists: number
          engagement_rate: number
          daily_views: Array<{
            date: string
            views: number
          }>
        }
      }
      get_popular_artists: {
        Args: Record<string, never>
        Returns: Array<{
          id: string
          name: string
          total_views: number
          total_likes: number
          total_artworks: number
        }>
      }
      increment_artwork_views: {
        Args: { artwork_id: string }
        Returns: void
      }
      delete_user_data: {
        Args: { user_id: string }
        Returns: void
      }
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
} 