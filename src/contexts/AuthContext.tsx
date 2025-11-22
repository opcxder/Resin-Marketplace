'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import type { User, AuthChangeEvent, Session } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

type UserRole = 'admin' | 'brand_owner' | 'user' | 'artist'

interface UserProfile {
  id: string
  full_name: string
  avatar_url: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  artist: any | null
  isLoading: boolean
  isAdmin: boolean
  isBrand: boolean
  isArtist: boolean
  signOut: () => Promise<void>
  refreshProfile: (userId: string) => Promise<void>
  refreshArtist: (userId: string) => Promise<void>
  updateProfile: (data: Partial<UserProfile>) => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  artist: null,
  isLoading: true,
  isAdmin: false,
  isBrand: false,
  isArtist: false,
  signOut: async () => {},
  refreshProfile: async (userId: string) => {},
  refreshArtist: async (userId: string) => {},
  updateProfile: async () => {}
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [artist, setArtist] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isBrand, setIsBrand] = useState(false)
  const [isArtist, setIsArtist] = useState(false)

  useEffect(() => {
    const supabase = createClientClient()

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: AuthChangeEvent, session: Session | null) => {
        setUser(session?.user ?? null)
        
        if (session?.user) {
          await refreshProfile(session.user.id)
        } else {
          setProfile(null)
          setArtist(null)
          setIsAdmin(false)
          setIsBrand(false)
          setIsArtist(false)
        }
        
        setIsLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  async function refreshProfile(userId: string) {
    const supabase = createClientClient()
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching user profile:', error)
      return
    }

    setProfile(profile)
    setIsAdmin(profile.role === 'admin')
    setIsBrand(profile.role === 'brand_owner')
    setIsArtist(profile.role === 'artist')
  }

  async function refreshArtist(userId: string) {
    const supabase = createClientClient()
    const { data: artistData, error } = await supabase
      .from('artists')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching artist profile:', error)
      return
    }

    setArtist(artistData)
  }

  async function updateProfile(data: Partial<UserProfile>) {
    if (!user) return

    const supabase = createClientClient()
    const { error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', user.id)

    if (error) throw error
    await refreshProfile(user.id)
  }

  async function signOut() {
    try {
      const supabase = createClientClient()
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Sign out error:', error)
        throw error
      }
      
      // Clear local state
      setUser(null)
      setProfile(null)
      setArtist(null)
      setIsAdmin(false)
      setIsBrand(false)
      setIsArtist(false)
      
      // Redirect to home page
      router.push('/')
    } catch (error) {
      console.error('Error during sign out:', error)
      // Still redirect even if there's an error
      router.push('/')
    }
  }

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        profile,
        artist,
        isLoading, 
        isAdmin,
        isBrand,
        isArtist,
        signOut,
        refreshProfile,
        refreshArtist,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
