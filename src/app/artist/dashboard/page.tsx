'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import type { Database } from '@/types/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { ArtworkCard } from '@/components/artwork/ArtworkCard'
import { Skeleton } from '@/components/ui/skeleton'
import { ImageIcon } from 'lucide-react'

type Artwork = Database['public']['Tables']['artworks']['Row']

interface DashboardStats {
  totalArtworks: number;
  totalViews: number;
  totalInquiries: number;
  totalLikes: number;
}

export default function ArtistDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats>({
    totalArtworks: 0,
    totalViews: 0,
    totalInquiries: 0,
    totalLikes: 0,
  })
  useEffect(() => {
    if (user) {
      fetchArtworks()
      fetchDashboardData()
    }
  }, [user])

  async function fetchArtworks() {
    try {
      const supabase = createClientClient()
      
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/auth/sign-in')
        return
      }

      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .eq('artist_id', session.user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      setArtworks(data)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load artworks",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function fetchDashboardData() {
    if (!user) return

    try {
      const supabase = createClientClient()
      
      // Fetch stats
      const { data: artworksData, error: artworksError } = await supabase
        .from('artworks')
        .select('*')
        .eq('artist_id', user.id)

      if (artworksError) throw artworksError

      setStats({
        totalArtworks: artworksData.length,
        totalViews: artworksData.reduce((acc, artwork) => acc + (artwork.views || 0), 0),
        totalInquiries: artworksData.reduce((acc, artwork) => acc + (artwork.inquiries || 0), 0),
        totalLikes: artworksData.reduce((acc, artwork) => acc + (artwork.likes || 0), 0),
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    }
  }

  const getStatusColor = (status: string): "default" | "destructive" | "outline" | "secondary" => {
    switch (status) {
      case 'approved':
        return 'secondary'
      case 'pending':
        return 'outline'
      case 'rejected':
        return 'destructive'
      default:
        return 'default'
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  <Skeleton className="h-4 w-24" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-[300px] w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Welcome back, {user?.user_metadata?.full_name || 'Artist'}</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Artworks</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalArtworks}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalViews}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inquiries</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalInquiries}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLikes}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Recent Artworks</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {artworks.slice(0, 4).map((artwork) => (
            <ArtworkCard key={artwork.id} artwork={artwork} />
          ))}
        </div>
      </div>
    </div>
  )
} 