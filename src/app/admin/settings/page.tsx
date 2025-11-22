'use client'

import { useEffect, useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Save } from 'lucide-react'

interface Settings {
  id?: number;
  maintenance_mode: boolean;
  // Note: Other settings are not implemented in database yet
}

export default function AdminSettings() {
  const [settings, setSettings] = useState<Settings>({
    maintenance_mode: false
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    const supabase = createClientClient()
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .single()

    if (error) {
      // If no settings exist, create default settings
      if (error.code === 'PGRST116') {
        const { data: newSettings, error: insertError } = await supabase
          .from('site_settings')
          .insert({ maintenance_mode: false })
          .select()
          .single()
        
        if (insertError) {
          toast.error('Failed to create default settings')
          return
        }
        setSettings(newSettings)
      } else {
        toast.error('Failed to load settings')
        return
      }
    } else {
      setSettings(data)
    }
    setIsLoading(false)
  }

  async function handleSave() {
    const supabase = createClientClient()
    const { error } = await supabase
      .from('site_settings')
      .update({ maintenance_mode: settings.maintenance_mode })
      .eq('id', settings.id)

    if (error) {
      toast.error('Failed to save settings')
      return
    }

    // Set maintenance mode cookie
    document.cookie = `maintenance_mode=${settings.maintenance_mode}; path=/`

    toast.success('Settings saved successfully')
  }


  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Site Settings</h1>
          <p className="text-muted-foreground">
            Manage site-wide settings and configurations
          </p>
        </div>
        <Card className="p-6">
          <div className="text-center">Loading...</div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Site Settings</h1>
        <p className="text-muted-foreground">
          Manage site-wide settings and configurations
        </p>
      </div>

      <Card className="p-6">
        <div className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-800 mb-2">⚠️ MVP Settings</h3>
            <p className="text-sm text-yellow-700">
              This is an MVP version. Only basic settings are available. 
              Advanced features like user registration control, artwork submission control, 
              and notification settings will be implemented in future versions.
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="maintenance_mode">Maintenance Mode</Label>
              <p className="text-sm text-muted-foreground">
                Put the site in maintenance mode. When enabled, visitors will see a maintenance page instead of the normal site.
              </p>
            </div>
            <Switch
              id="maintenance_mode"
              checked={settings.maintenance_mode}
              onCheckedChange={(checked) => {
                setSettings({ ...settings, maintenance_mode: checked })
              }}
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Save Settings
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}