'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/use-toast'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'

export default function SignUpForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'user' as 'admin' | 'artist' | 'brand_owner' | 'user',
    adminKey: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const supabase = createClientClient()

    try {
      // Validate admin key if trying to create admin account
      if (formData.role === 'admin' && formData.adminKey !== 'admin123') {
        throw new Error('Invalid admin key')
      }

      // Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.full_name,
            role: formData.role
          }
        }
      })

      if (authError) {
        throw authError
      }

      if (!authData.user) {
        throw new Error('Failed to create user account')
      }

      // Create user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          full_name: formData.full_name,
          role: formData.role,
          email: formData.email
        })
        .select()
        .single()

      if (profileError) {
        console.error('Profile creation error:', profileError)
        throw new Error('Failed to create user profile: ' + profileError.message)
      }

      // If user is an artist, create artist profile
      if (formData.role === 'artist') {
        const { error: artistError } = await supabase
          .from('artists')
          .insert({
            id: authData.user.id,
            display_name: formData.full_name,
            bio: '',
            email_notifications: true,
            portfolio_images: []
          })

        if (artistError) {
          console.error('Artist profile creation error:', artistError)
          // Don't throw error here, just log it
        }
      }

      toast({
        title: 'Success',
        description: 'Account created successfully! Please check your email to verify your account.'
      })

      // Redirect based on role
      if (formData.role === 'admin') {
        router.push('/admin/dashboard')
      } else if (formData.role === 'brand_owner') {
        router.push('/brands/new')
      } else if (formData.role === 'artist') {
        router.push('/artist/dashboard')
      } else {
        router.push('/marketplace')
      }
    } catch (error: any) {
      console.error('Signup process error:', error)
      toast({
        title: 'Error',
        description: error.message || 'Failed to create account',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Create Account</h2>
        <p className="text-gray-600">Join our marketplace community</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="full_name">Full Name</Label>
          <Input
            id="full_name"
            type="text"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            disabled={isLoading}
            minLength={6}
          />
        </div>

        <div>
          <Label htmlFor="role">Account Type</Label>
          <Select
            value={formData.role}
            onValueChange={(value: 'admin' | 'artist' | 'brand_owner' | 'user') => 
              setFormData({ ...formData, role: value })
            }
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select account type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="artist">Artist</SelectItem>
              <SelectItem value="brand_owner">Brand Owner</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {formData.role === 'admin' && (
          <div>
            <Label htmlFor="adminKey">Admin Key</Label>
            <Input
              id="adminKey"
              type="password"
              value={formData.adminKey}
              onChange={(e) => setFormData({ ...formData, adminKey: e.target.value })}
              placeholder="Enter admin key"
              required
              disabled={isLoading}
            />
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            'Create Account'
          )}
        </Button>
      </form>

      <div className="text-center">
        <p className="text-sm text-gray-600">
          Already have an account?{' '}
          <Link
            href="/auth/sign-in"
            className="text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}