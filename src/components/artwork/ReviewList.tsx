'use client'

import { useEffect, useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { Card, CardContent } from '@/components/ui/card'
import { Star } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Database } from '@/types/supabase'

type Review = Database['public']['Tables']['reviews']['Row'] & {
  user: {
    id: string
    email: string
  } | null
}

interface ReviewListProps {
  artworkId: string
}

export function ReviewList({ artworkId }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadReviews()
  }, [artworkId])

  async function loadReviews() {
    const supabase = createClientClient()

    // Get artwork statistics
    const { data: artwork } = await supabase
      .from('artworks')
      .select('average_rating, total_reviews')
      .eq('id', artworkId)
      .single()

    if (artwork) {
      setAverageRating(artwork.average_rating || 0)
      setTotalReviews(artwork.total_reviews || 0)
    }

    // Get approved reviews
    const { data: reviewsData } = await supabase
      .from('reviews')
      .select(`
        *,
        user:user_id (id, email)
      `)
      .eq('artwork_id', artworkId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    if (reviewsData) {
      setReviews(reviewsData)
    }

    setIsLoading(false)
  }

  if (isLoading) {
    return <div className="animate-pulse">Loading reviews...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Star className="fill-yellow-400 text-yellow-400" size={24} />
          <span className="text-2xl font-bold">{averageRating.toFixed(1)}</span>
        </div>
        <span className="text-muted-foreground">
          {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
        </span>
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-muted-foreground">No reviews yet</p>
        ) : (
          reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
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
                      {review.user?.email?.split('@')[0]} •{' '}
                      {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <p className="mt-2">{review.comment}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}