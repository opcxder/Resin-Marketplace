'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClientClient } from '@/lib/supabase/index'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, Save } from 'lucide-react'

interface ArtistSettings {
  email_notifications: boolean
  whatsapp_notifications: boolean
  profile_visibility: boolean
}

export default function ArtistSettingsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [settings, setSettings] = useState<ArtistSettings>({
    email_notifications: true,
    whatsapp_notifications: false,
    profile_visibility: true,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (user) {
      loadSettings()
    }
  }, [user])

  async function loadSettings() {
    if (!user) return

    try {
      setIsLoading(true)
      const supabase = createClientClient()

      const { data, error } = await supabase
        .from('artists')
        .select('email_notifications, whatsapp_notifications, profile_visibility')
        .eq('id', user.id)
        .single()

      if (error) throw error

      if (data) {
        setSettings({
          email_notifications: data.email_notifications ?? true,
          whatsapp_notifications: data.whatsapp_notifications ?? false,
          profile_visibility: data.profile_visibility ?? true,
        })
      }
    } catch (error) {
      console.error('Error loading settings:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load settings",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSave() {
    if (!user) return

    try {
      setIsSaving(true)
      const supabase = createClientClient()

      const { error } = await supabase
        .from('artists')
        .update({
          email_notifications: settings.email_notifications,
          whatsapp_notifications: settings.whatsapp_notifications,
          profile_visibility: settings.profile_visibility,
        })
        .eq('id', user.id)

      if (error) throw error

      toast({
        title: "Success",
        description: "Settings saved successfully",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save settings",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Settings</h1>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive email notifications for new inquiries and updates
                </p>
              </div>
              <Switch
                checked={settings.email_notifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, email_notifications: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">WhatsApp Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive WhatsApp notifications for urgent inquiries
                </p>
              </div>
              <Switch
                checked={settings.whatsapp_notifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, whatsapp_notifications: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Profile Visibility</Label>
                <p className="text-sm text-muted-foreground">
                  Make your profile visible to other users
                </p>
              </div>
              <Switch
                checked={settings.profile_visibility}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, profile_visibility: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}
