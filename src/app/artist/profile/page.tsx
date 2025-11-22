'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { createClientClient } from '@/lib/supabase/index'
import { Gallery } from '@/components/ui/gallery'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/use-toast'
import { ErrorBoundary } from '@/components/error-boundary'
import { Loader2 } from 'lucide-react'

interface ArtistProfile {
  id: string
  display_name: string
  bio: string
  whatsapp: string
  email_notifications: boolean
  portfolio_images: string[]
}

export default function ArtistProfilePage() {
  const router = useRouter()
  const { user, artist, refreshArtist } = useAuth()
  const { toast } = useToast()
  const [profile, setProfile] = useState<ArtistProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!user || !artist) {
      router.push('/auth')
      return
    }

    loadProfile()
  }, [user, artist])

  async function loadProfile() {
    try {
      setIsLoading(true)
      const supabase = createClientClient()

      const { data, error } = await supabase
        .from('artists')
        .select('*')
        .eq('id', user!.id)
        .single()

      if (error) throw error

      setProfile(data)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load profile",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!profile) return

    try {
      setIsSaving(true)
      const supabase = createClientClient()

      const { error } = await supabase
        .from('artists')
        .update({
          display_name: profile.display_name,
          bio: profile.bio,
          whatsapp: profile.whatsapp,
          email_notifications: profile.email_notifications,
          portfolio_images: profile.portfolio_images
        })
        .eq('id', user!.id)

      if (error) throw error

      await refreshArtist(user!.id)
      
      toast({
        title: "Success",
        description: "Profile updated successfully",
      })
      
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggle = (checked: boolean) => {
    // ... existing code ...
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!profile) return null

  return (
    <ErrorBoundary>
      <div className="container py-10">
        <h1 className="text-3xl font-bold mb-8">Artist Profile</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Basic Information</h2>
            <div className="grid gap-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={profile.display_name}
                  onChange={(e) => setProfile({ ...profile, display_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Bio</label>
                <Textarea
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="min-h-[100px]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Contact Preferences</h2>
            <div className="grid gap-4">
              <div>
                <label className="text-sm font-medium">WhatsApp Number</label>
                <Input
                  value={profile.whatsapp}
                  onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={profile.email_notifications}
                  onCheckedChange={(checked: boolean) => 
                    setProfile({ ...profile, email_notifications: checked })
                  }
                />
                <label className="text-sm font-medium">
                  Receive email notifications for new inquiries
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Portfolio Images</h2>
            <Gallery
              images={profile.portfolio_images}
              bucket="portfolios"
              onImagesChange={(images) => 
                setProfile({ ...profile, portfolio_images: images })
              }
              maxImages={10}
            />
          </div>

          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </form>
      </div>
    </ErrorBoundary>
  )
} 