// Admin data caching system to prevent unnecessary database calls
interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number // Time to live in milliseconds
}

class AdminCache {
  private cache = new Map<string, CacheEntry<any>>()
  private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes
  private cleanupInterval: NodeJS.Timeout | null = null

  constructor() {
    // Start cleanup interval to prevent memory leaks
    this.startCleanup()
  }

  private startCleanup() {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => {
      this.cleanup()
    }, 60 * 1000)
  }

  private cleanup() {
    const now = Date.now()
    const keysToDelete: string[] = []
    
    this.cache.forEach((entry, key) => {
      if (now - entry.timestamp > entry.ttl) {
        keysToDelete.push(key)
      }
    })
    
    keysToDelete.forEach(key => this.cache.delete(key))
  }

  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
    this.cache.clear()
  }

  set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data
  }

  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return false
    }

    return true
  }

  clear(): void {
    this.cache.clear()
  }

  // Check if we should skip database calls based on previous empty results
  shouldSkipEmptyTable(tableName: string): boolean {
    const key = `empty_${tableName}`
    const entry = this.cache.get(key)
    if (!entry) return false

    // If we recently found this table empty, skip for 2 minutes
    const now = Date.now()
    return (now - entry.timestamp) < (2 * 60 * 1000)
  }

  // Mark a table as empty to skip future calls
  markTableEmpty(tableName: string): void {
    this.set(`empty_${tableName}`, true, 2 * 60 * 1000) // 2 minutes
  }

  // Clear empty table cache when new data might be added
  clearEmptyTableCache(tableName: string): void {
    this.cache.delete(`empty_${tableName}`)
  }
}

export const adminCache = new AdminCache()

// Cache keys
export const CACHE_KEYS = {
  USERS: 'admin_users',
  ARTWORKS: 'admin_artworks',
  ARTISTS: 'admin_artists',
  MESSAGES: 'admin_messages',
  CONTENT_APPROVALS: 'admin_content_approvals',
  BAN_LOGS: 'admin_ban_logs',
  DASHBOARD_STATS: 'admin_dashboard_stats'
} as const
