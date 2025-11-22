'use client'

import { useEffect, useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { BrandAnalytics } from '@/components/brands/BrandAnalytics'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

type BrandStatus = 'pending' | 'approved' | 'rejected'

interface Brand {
  status: BrandStatus
  created_at: string
}

interface MonthlyStats {
  month: string
  pending: number
  approved: number
  rejected: number
}

export default function BrandAnalyticsPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/sign-in')
      return
    }

    if (user) {
      loadBrandData()
    }
  }, [user, isLoading, router])

  async function loadBrandData() {
    try {
      const supabase = createClientClient()
      
      // Fetch brand statistics
      const { data: brandsData } = await supabase
        .from('brands')
        .select('status, created_at')

      if (brandsData) {
        setBrands(brandsData)
      }
    } catch (error) {
      console.error('Error loading brand data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (isLoading || loading) {
    return <div>Loading...</div>
  }

  if (!user) {
    return null
  }

  if (brands.length === 0) {
    return <div>No brand data available</div>
  }

  const typedBrands = brands as Brand[]

  // Calculate statistics
  const totalBrands = typedBrands.length
  const pendingBrands = typedBrands.filter((brand) => brand.status === 'pending').length
  const approvedBrands = typedBrands.filter((brand) => brand.status === 'approved').length
  const rejectedBrands = typedBrands.filter((brand) => brand.status === 'rejected').length

  // Calculate monthly statistics
  const monthlyStats = typedBrands.reduce((acc, brand) => {
    const date = new Date(brand.created_at)
    const month = date.toLocaleString('default', { month: 'short', year: 'numeric' })
    
    if (!acc[month]) {
      acc[month] = {
        month,
        pending: 0,
        approved: 0,
        rejected: 0,
      }
    }

    acc[month][brand.status]++
    return acc
  }, {} as Record<string, MonthlyStats>)

  const monthlyStatsArray = Object.values(monthlyStats).sort((a, b) => {
    const dateA = new Date(a.month)
    const dateB = new Date(b.month)
    return dateA.getTime() - dateB.getTime()
  })

  const analyticsData = {
    totalBrands,
    pendingBrands,
    approvedBrands,
    rejectedBrands,
    monthlyStats: monthlyStatsArray,
  }

  return (
    <div className="container mx-auto py-6">
      <h1 className="text-3xl font-bold mb-6">Brand Analytics</h1>
      <BrandAnalytics data={analyticsData} />
    </div>
  )
} 