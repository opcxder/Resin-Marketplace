'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientClient } from '@/lib/supabase/index'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Star } from 'lucide-react'

interface ReviewFormProps {
  artworkId: string
  onSuccess?: () => void
}

export function ReviewForm({ artworkId, onSuccess }: ReviewFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (rating === 0) {
      toast({
        title: 'Error',
        description: 'Please select a rating',
        variant: 'destructive',
      })
      return
    }

    if (!comment.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a review comment',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    const supabase = createClientClient()

    const { error } = await supabase
      .from('reviews')
      .insert({
        artwork_id: artworkId,
        rating,
        comment: comment.trim(),
      })

    setIsSubmitting(false)

    if (error) {
      console.error('Error submitting review:', error)
      toast({
        title: 'Error',
        description: 'Failed to submit review. Please try again.',
        variant: 'destructive',
      })
      return
    }

    toast({
      title: 'Success',
      description: 'Your review has been submitted for moderation.',
    })

    setRating(0)
    setComment('')
    onSuccess?.() // Callback to refresh reviews list
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              className="p-1 hover:scale-110 transition-transform"
            >
              <Star
                className={value <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                size={24}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="comment" className="text-sm font-medium">
          Review
        </label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your thoughts about this artwork..."
          rows={4}
        />
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Review'}
      </Button>
    </form>
  )
}