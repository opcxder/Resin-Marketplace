'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/use-toast'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { ContentContainer } from '@/components/layout/ContentContainer'

const formSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
  role: z.enum(['user', 'artist', 'admin'])
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
})

export default function SignUpPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      role: 'user'
    }
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    const supabase = createClientClient()

    try {
      console.log('Starting signup process...')
      
      // Sign up the user without metadata first
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: values.email,
        password: values.password
      })

      if (authError) {
        console.error('Auth error:', authError)
        throw authError
      }

      console.log('Auth successful:', authData)

      if (!authData.user) {
        throw new Error('No user data returned')
      }

      // Create user profile with role
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          role: values.role,
          email: values.email,
          full_name: values.email.split('@')[0]
        })

      if (profileError) {
        console.error('Error creating user profile:', profileError)
        throw profileError
      }

      // If artist, create artist profile
      if (values.role === 'artist') {
        const { error: artistError } = await supabase
          .from('artists')
          .insert({
            id: authData.user.id,
            display_name: values.email.split('@')[0], // Temporary name from email
            bio: 'New artist',
            whatsapp: '',
            portfolio_images: []
          })

        if (artistError) {
          console.error('Artist profile creation error:', artistError)
          throw artistError
        }
      }

      // Create user activity record
      const { error: activityError } = await supabase
        .from('user_activity')
        .insert({
          user_id: authData.user.id,
          activity_type: 'signup',
          metadata: { signup_date: new Date().toISOString() }
        })

      if (activityError) {
        console.error('Activity record creation error:', activityError)
        throw activityError
      }

      toast({
        title: 'Success',
        description: 'Account created successfully! Please check your email to verify your account.'
      })

      router.push('/auth/sign-in')
    } catch (error: any) {
      console.error('Signup process error:', error)
      toast({
        title: 'Error',
        description: error.message || 'Failed to create account. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Breadcrumb items={[
          { label: 'Sign Up' }
        ]} />
      </div>
      <ContentContainer>
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 text-[#333333]">Create an Account</h1>
            <p className="text-[#666666]">
              Join our community of art lovers and artists
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="email" className="block text-sm font-medium text-[#333333] mb-1">Email</Label>
              <Input
                id="email"
                type="email"
                {...form.register('email')}
                className="w-full"
              />
              {form.formState.errors.email && (
                <p className="text-sm text-red-500 mt-1">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="password" className="block text-sm font-medium text-[#333333] mb-1">Password</Label>
              <Input
                id="password"
                type="password"
                {...form.register('password')}
                className="w-full"
              />
              {form.formState.errors.password && (
                <p className="text-sm text-red-500 mt-1">{form.formState.errors.password.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="block text-sm font-medium text-[#333333] mb-1">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...form.register('confirmPassword')}
                className="w-full"
              />
              {form.formState.errors.confirmPassword && (
                <p className="text-sm text-red-500 mt-1">{form.formState.errors.confirmPassword.message}</p>
              )}
            </div>

          <div>
            <Label className="block text-sm font-medium text-[#333333] mb-1">Account Type</Label>
            <RadioGroup
              value={form.watch('role')}
              onValueChange={(value: 'user' | 'artist') => form.setValue('role', value)}
              className="flex flex-col space-y-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="user" id="user" />
                <Label htmlFor="user" className="text-sm text-[#333333]">Collector - I want to browse and collect artwork</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="artist" id="artist" />
                <Label htmlFor="artist" className="text-sm text-[#333333]">Artist - I want to showcase and sell my artwork</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="admin" id="admin" />
                <Label htmlFor="admin" className="text-sm text-[#333333]">Admin - I want to manage the platform</Label>
              </div>
            </RadioGroup>
          </div>

          <Button type="submit" className="w-full bg-[#D4D4CC] text-[#333333] hover:bg-[#C4C4BC]" disabled={isLoading}>
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-[#666666]">
            Already have an account?{' '}
            <Link href="/auth/sign-in" className="text-[#333333] hover:text-[#666666] font-medium">
              Sign in
            </Link>
          </p>
        </div>
        </div>
      </ContentContainer>
    </div>
  )
}