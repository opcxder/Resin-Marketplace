import { useState, useEffect, useCallback } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { adminCache, CACHE_KEYS } from '@/lib/admin-cache'

interface UseAdminDataOptions {
  cacheKey: string
  ttl?: number
  skipEmptyCheck?: boolean
}

export function useAdminData<T>(
  fetchFunction: () => Promise<T>,
  options: UseAdminDataOptions
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { cacheKey, ttl = 5 * 60 * 1000, skipEmptyCheck = false } = options

  const fetchData = useCallback(async () => {
    // Check cache first
    const cachedData = adminCache.get<T>(cacheKey)
    if (cachedData) {
      setData(cachedData)
      setLoading(false)
      return
    }

    // Check if we should skip empty table calls
    if (!skipEmptyCheck && adminCache.shouldSkipEmptyTable(cacheKey)) {
      setData(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const result = await fetchFunction()
      
      // Cache the result
      adminCache.set(cacheKey, result, ttl)
      
      // If result is empty, mark table as empty
      if (Array.isArray(result) && result.length === 0) {
        adminCache.markTableEmpty(cacheKey)
      }
      
      setData(result)
    } catch (err) {
      console.error(`Error fetching ${cacheKey}:`, err)
      setError(err instanceof Error ? err.message : 'Failed to fetch data')
      // Don't cache errors, but don't mark table as empty either
    } finally {
      setLoading(false)
    }
  }, [fetchFunction, cacheKey, ttl, skipEmptyCheck])

  const refresh = useCallback(() => {
    // Clear cache and fetch fresh data
    adminCache.clearEmptyTableCache(cacheKey)
    adminCache.set(cacheKey, null, 0) // Clear cache
    fetchData()
  }, [fetchData, cacheKey])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { data, loading, error, refresh }
}

// Specific hooks for common admin data
export function useUsers() {
  return useAdminData(
    async () => {
      const supabase = createClientClient()
      const { data, error } = await supabase
        .from('profiles')
        .select('*, artists (*)')
        .neq('role', 'admin')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    },
    { cacheKey: CACHE_KEYS.USERS }
  )
}

export function useArtworks() {
  return useAdminData(
    async () => {
      const supabase = createClientClient()
      const { data, error } = await supabase
        .from('artworks')
        .select(`
          *,
          artist:profiles!artist_id (full_name, email)
        `)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    },
    { cacheKey: CACHE_KEYS.ARTWORKS }
  )
}

export function useArtists() {
  return useAdminData(
    async () => {
      const supabase = createClientClient()
      const { data, error } = await supabase
        .from('artists')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    },
    { cacheKey: CACHE_KEYS.ARTISTS }
  )
}

export function useMessages() {
  return useAdminData(
    async () => {
      const supabase = createClientClient()
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    },
    { cacheKey: CACHE_KEYS.MESSAGES }
  )
}

export function useContentApprovals() {
  return useAdminData(
    async () => {
      const supabase = createClientClient()
      const { data, error } = await supabase
        .from('content_approvals')
        .select(`
          *,
          content:content_id
        `)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    },
    { cacheKey: CACHE_KEYS.CONTENT_APPROVALS }
  )
}

export function useBanLogs() {
  return useAdminData(
    async () => {
      const supabase = createClientClient()
      const { data, error } = await supabase
        .from('artist_ban_logs')
        .select(`
          *,
          artist:profiles!artist_id (full_name, email),
          admin:profiles!banned_by (email)
        `)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    },
    { cacheKey: CACHE_KEYS.BAN_LOGS }
  )
}

export function useDashboardStats() {
  return useAdminData(
    async () => {
      const supabase = createClientClient()
      
      // Get counts in parallel
      const [userCount, artworkCount, artistCount, pendingCount] = await Promise.all([
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .neq('role', 'admin'),
        supabase
          .from('artworks')
          .select('*', { count: 'exact', head: true }),
        supabase
          .from('artists')
          .select('*', { count: 'exact', head: true }),
        supabase
          .from('artworks')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending')
      ])

      return {
        totalUsers: userCount.count || 0,
        totalArtworks: artworkCount.count || 0,
        totalArtists: artistCount.count || 0,
        pendingApprovals: pendingCount.count || 0
      }
    },
    { cacheKey: CACHE_KEYS.DASHBOARD_STATS, ttl: 2 * 60 * 1000 } // 2 minutes for stats
  )
}
