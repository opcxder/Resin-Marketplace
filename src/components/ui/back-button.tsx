'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

interface BackButtonProps {
  fallbackUrl?: string
}

export function BackButton({ fallbackUrl = '/' }: BackButtonProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleBack = () => {
    // If we're on admin dashboard, go to homepage
    if (pathname === '/admin/dashboard') {
      router.push('/')
      return
    }
    
    // If we're on other admin pages, go to admin dashboard
    if (pathname.startsWith('/admin/') && pathname !== '/admin/dashboard') {
      router.push('/admin/dashboard')
      return
    }
    
    // For other pages, use browser back or fallback
    if (window.history.length > 2) {
      router.back()
    } else {
      router.push(fallbackUrl)
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="mb-4"
      onClick={handleBack}
    >
      <ArrowLeft className="h-4 w-4 mr-2" />
      Back
    </Button>
  )
} 