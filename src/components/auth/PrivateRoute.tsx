'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

interface PrivateRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  requireArtist?: boolean
  requireAdmin?: boolean
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({
  children,
  requireAuth = true,
  requireArtist = false,
  requireAdmin = false,
}) => {
  const { user, isLoading, isArtist, isAdmin } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    // Check if authenticated
    if (requireAuth && !user) {
      router.push('/auth/sign-in')
      return
    }

    // Check if artist role is required
    if (requireArtist && !isArtist) {
      router.push('/marketplace')
      return
    }

    // Check if admin role is required
    if (requireAdmin && !isAdmin) {
      router.push('/marketplace')
      return
    }
  }, [user, isLoading, isArtist, isAdmin, requireAuth, requireArtist, requireAdmin, router])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  // Check if authenticated
  if (requireAuth && !user) {
    return null
  }

  // Check if artist role is required
  if (requireArtist && !isArtist) {
    return null
  }

  // Check if admin role is required
  if (requireAdmin && !isAdmin) {
    return null
  }

  return <>{children}</>
}

export default PrivateRoute