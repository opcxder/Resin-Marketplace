'use client'

import { useEffect, useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Star } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Database } from '@/types/supabase'

type Review = Database['public']['Tables']['reviews']['Row'] & {
  user: {
    id: string
    email: string
  } | null
  artwork: {
    id: string
    title: string
  } | null
}

export default function ReviewModerationPage() {
  const { toast } = useToast()
  const [reviews, setReviews] = useState<Review[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [rejectionReason, setRejectionReason] = useState('')
  const [selectedReview, setSelectedReview] = useState<string | null>(null)

  useEffect(() => {
    loadPendingReviews()
  }, [])

  async function loadPendingReviews() {
    const supabase = createClientClient()

    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        user:user_id (id, email),
        artwork:artwork_id (id, title)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading reviews:', error)
      toast({
        title: 'Error',
        description: 'Failed to load pending reviews',
        variant: 'destructive',
      })
      return
    }

    if (data) {
      setReviews(data)
    }

    setIsLoading(false)
  }

  async function handleModeration(reviewId: string, status: 'approved' | 'rejected') {
    if (status === 'rejected' && !rejectionReason.trim()) {
      toast({
        title: 'Error',
        description: 'Please provide a reason for rejection',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)
    const supabase = createClientClient()

    const { error } = await supabase
      .from('reviews')
      .update({
        status,
        rejection_reason: status === 'rejected' ? rejectionReason : null,
        moderated_at: new Date().toISOString(),
      })
      .eq('id', reviewId)

    if (error) {
      console.error('Error moderating review:', error)
      toast({
        title: 'Error',
        description: 'Failed to moderate review',
        variant: 'destructive',
      })
      setIsLoading(false)
      return
    }

    toast({
      title: 'Success',
      description: `Review has been ${status}`,
    })

    setRejectionReason('')
    setSelectedReview(null)
    await loadPendingReviews()
  }

  if (isLoading) {
    return <div className="animate-pulse">Loading reviews...</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Review Moderation</h1>

      <div className="space-y-6">
        {reviews.length === 0 ? (
          <p className="text-muted-foreground">No pending reviews to moderate</p>
        ) : (
          reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2">
                    <p className="font-medium">
                      Review for: {review.artwork?.title}
                    </p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star
                          key={value}
                          size={16}
                          className={value <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      By: {review.user?.email} •{' '}
                      {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                    </p>
                    <p className="mt-2">{review.comment}</p>
                  </div>

                  <div className="space-y-2">
                    {selectedReview === review.id && (
                      <Input
                        placeholder="Reason for rejection"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className="mb-2"
                      />
                    )}
                    <div className="flex gap-2">
                      <Button
                        variant="default"
                        onClick={() => handleModeration(review.id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          if (selectedReview === review.id) {
                            handleModeration(review.id, 'rejected')
                          } else {
                            setSelectedReview(review.id)
                          }
                        }}
                      >
                        {selectedReview === review.id ? 'Confirm Reject' : 'Reject'}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}