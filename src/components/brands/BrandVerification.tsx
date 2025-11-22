'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useToast } from '@/components/ui/use-toast'
import { Loader2 } from 'lucide-react'

interface Verification {
  id: string
  status: 'pending' | 'verified' | 'rejected'
  verification_type: 'email' | 'phone' | 'document' | 'social'
  verification_data: {
    platform?: string
    data: any
  }
  verified_at: string | null
}

interface BrandVerificationProps {
  brandId: string
  verifications: Verification[]
  isOwner: boolean
}

export function BrandVerification({ brandId, verifications, isOwner }: BrandVerificationProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClientComponentClient()

  const handleSocialVerification = async (platform: string) => {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .rpc('verify_brand_social_media', {
          p_brand_id: brandId,
          p_platform: platform,
          p_verification_data: {
            // Add platform-specific verification data
            timestamp: new Date().toISOString(),
          },
        })

      if (error) throw error

      toast({
        title: 'Verification Requested',
        description: `Verification request for ${platform} has been submitted.`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit verification request.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-500'
      case 'pending':
        return 'bg-yellow-500'
      case 'rejected':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Brand Verification</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {verifications.map((verification) => (
            <div key={verification.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  {verification.verification_type.charAt(0).toUpperCase() +
                    verification.verification_type.slice(1)}{' '}
                  Verification
                </p>
                {verification.verification_data.platform && (
                  <p className="text-sm text-muted-foreground">
                    Platform: {verification.verification_data.platform}
                  </p>
                )}
                {verification.verified_at && (
                  <p className="text-sm text-muted-foreground">
                    Verified on: {new Date(verification.verified_at).toLocaleDateString()}
                  </p>
                )}
              </div>
              <Badge className={getStatusColor(verification.status)}>
                {verification.status}
              </Badge>
            </div>
          ))}

          {isOwner && (
            <div className="pt-4">
              <h3 className="text-sm font-medium mb-2">Verify Social Media</h3>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleSocialVerification('twitter')}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Verify Twitter'
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSocialVerification('instagram')}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Verify Instagram'
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSocialVerification('facebook')}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Verify Facebook'
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
} 