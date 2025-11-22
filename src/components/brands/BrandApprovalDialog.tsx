import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

interface BrandApprovalDialogProps {
  brandId: string
  isOpen: boolean
  onClose: () => void
  onApprovalChange: () => void
}

export function BrandApprovalDialog({
  brandId,
  isOpen,
  onClose,
  onApprovalChange,
}: BrandApprovalDialogProps) {
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  const supabase = createClientComponentClient()

  const handleApprove = async () => {
    try {
      setIsSubmitting(true)
      const { error } = await supabase
        .from('content_approvals')
        .insert({
          content_type: 'brand',
          content_id: brandId,
          status: 'approved',
          review_notes: notes,
        })

      if (error) throw error

      // Update brand status
      const { error: updateError } = await supabase
        .from('brands')
        .update({ status: 'approved' })
        .eq('id', brandId)

      if (updateError) throw updateError

      toast({
        title: 'Success',
        description: 'Brand approved successfully',
      })
      onApprovalChange()
      onClose()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to approve brand',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReject = async () => {
    try {
      setIsSubmitting(true)
      const { error } = await supabase
        .from('content_approvals')
        .insert({
          content_type: 'brand',
          content_id: brandId,
          status: 'rejected',
          review_notes: notes,
        })

      if (error) throw error

      // Update brand status
      const { error: updateError } = await supabase
        .from('brands')
        .update({ status: 'rejected' })
        .eq('id', brandId)

      if (updateError) throw updateError

      toast({
        title: 'Success',
        description: 'Brand rejected successfully',
      })
      onApprovalChange()
      onClose()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to reject brand',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review Brand</DialogTitle>
          <DialogDescription>
            Please review this brand submission and provide any additional notes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Textarea
            placeholder="Add review notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleReject}
            disabled={isSubmitting}
          >
            Reject
          </Button>
          <Button
            onClick={handleApprove}
            disabled={isSubmitting}
          >
            Approve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 