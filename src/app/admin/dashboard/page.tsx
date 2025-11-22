'use client'

import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { useToast } from '@/components/ui/use-toast'
import { useUsers, useArtworks, useArtists, useDashboardStats } from '@/hooks/use-admin-data'
import { createClientClient } from '@/lib/supabase/index'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import {
  Users,
  Image as ImageIcon,
  DollarSign,
  AlertCircle,
  UserCheck
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
)

interface User {
  id: string
  email: string
  role: 'user' | 'artist' | 'admin'
  is_active: boolean
}

interface Artwork {
  id: string
  title: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

interface Artist {
  id: string
  display_name: string
  created_at: string
}

interface MonthlyStats {
  month: string
  count: number
}

interface RevenueStats {
  month: string
  total: number
}

interface DashboardStats {
  totalUsers: number
  totalArtworks: number
  totalArtists: number
  pendingApprovals: number
}

interface Column {
  header: string
  accessorKey: string
  cell?: (props: { row: { original: any } }) => React.ReactNode
}

export default function AdminDashboard() {
  const { toast } = useToast()
  
  // Use smart caching hooks
  const { data: users, loading: usersLoading, refresh: refreshUsers } = useUsers()
  const { data: artworks, loading: artworksLoading, refresh: refreshArtworks } = useArtworks()
  const { data: artists, loading: artistsLoading, refresh: refreshArtists } = useArtists()
  const { data: stats, loading: statsLoading, refresh: refreshStats } = useDashboardStats()
  
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats[]>([])
  const [revenueStats, setRevenueStats] = useState<RevenueStats[]>([])

  const loading = usersLoading || artworksLoading || artistsLoading || statsLoading

  // Load analytics data only when needed
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const supabase = createClientClient()
        const { data: analyticsData } = await supabase
          .rpc('get_dashboard_analytics')
        setMonthlyStats(analyticsData?.monthlySignups || [])
        setRevenueStats(analyticsData?.monthlySales || [])
      } catch (error) {
        // Analytics are optional, don't show error
        console.warn('Analytics data not available')
      }
    }

    loadAnalytics()
  }, [])

  async function handleArtworkModeration(id: string, status: 'approved' | 'rejected') {
    const supabase = createClientClient()

    try {
      await supabase
        .from('artworks')
        .update({ status })
        .eq('id', id)

      // Refresh the artworks data using the hook
      refreshArtworks()
      
      toast({
        title: "Success",
        description: `Artwork ${status} successfully`,
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${status} artwork`,
      })
    }
  }

  async function handleUserStatus(userId: string, isActive: boolean) {
    const supabase = createClientClient()

    try {
      await supabase
        .from('profiles')
        .update({ is_active: isActive })
        .eq('id', userId)

      // Refresh the users data using the hook
      refreshUsers()

      toast({
        title: "Success",
        description: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update user status",
      })
    }
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      description: 'Registered users on the platform'
    },
    {
      title: 'Total Artworks',
      value: stats?.totalArtworks || 0,
      icon: ImageIcon,
      description: 'Artworks listed on the platform'
    },
    {
      title: 'Total Artists',
      value: stats?.totalArtists || 0,
      icon: UserCheck,
      description: 'Verified artists on the platform'
    },
    {
      title: 'Pending Approvals',
      value: stats?.pendingApprovals || 0,
      icon: AlertCircle,
      description: 'Artworks waiting for approval'
    }
  ]

  const artworkColumns = [
    {
      accessorKey: 'title',
      header: 'Title',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <Badge
            variant={
              status === 'approved'
                ? 'default'
                : status === 'rejected'
                ? 'destructive'
                : 'secondary'
            }
          >
            {status}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Created At',
      cell: ({ row }) => {
        const date = new Date(row.original.created_at)
        return date.toLocaleDateString()
      },
    },
  ] as Column[]

  const artistColumns = [
    {
      accessorKey: 'display_name',
      header: 'Name',
    },
    {
      accessorKey: 'created_at',
      header: 'Joined At',
      cell: ({ row }) => {
        const date = new Date(row.original.created_at)
        return date.toLocaleDateString()
      },
    },
  ] as Column[]

  const userColumns = [
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'role',
      header: 'Role',
    },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ row }) => {
        const isActive = row.original.is_active
        return (
          <Badge variant={isActive ? 'default' : 'destructive'}>
            {isActive ? 'Active' : 'Inactive'}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const user = row.original
        return (
          <Button
            size="sm"
            variant={user.is_active ? "destructive" : "default"}
            onClick={() => handleUserStatus(user.id, !user.is_active)}
          >
            {user.is_active ? 'Deactivate' : 'Activate'}
          </Button>
        )
      },
    },
  ] as Column[]

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold">
                    {loading ? '...' : card.value}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {card.description}
              </p>
            </Card>
          )
        })}
      </div>

      <Tabs defaultValue="moderation" className="space-y-4">
        <TabsList>
          <TabsTrigger value="moderation">Content Moderation</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="moderation">
          <Card>
            <CardHeader>
              <CardTitle>Pending Artworks</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Loading artworks...</p>
                </div>
              ) : !artworks || artworks.filter(artwork => artwork.status === 'pending').length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No pending artworks at the moment.</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    All submitted artworks have been reviewed.
                  </p>
                </div>
              ) : (
                <DataTable
                  columns={artworkColumns}
                  data={artworks?.filter(artwork => artwork.status === 'pending') || []}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Loading users...</p>
                </div>
              ) : !users || users.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No users registered yet.</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Users will appear here once they register on the platform.
                  </p>
                </div>
              ) : (
                <DataTable
                  columns={userColumns}
                  data={users || []}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly User Signups</CardTitle>
              </CardHeader>
              <CardContent>
                <Bar
                  data={{
                    labels: monthlyStats.map(item => item.month),
                    datasets: [{
                      label: 'New Users',
                      data: monthlyStats.map(item => item.count),
                      backgroundColor: 'rgba(234, 179, 8, 0.5)',
                    }]
                  }}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { position: 'top' as const },
                      title: { display: false }
                    }
                  }}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    This is a marketplace platform that connects buyers and sellers via WhatsApp.
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    No sales tracking needed - transactions happen directly between users.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
} 