'use client'

import { useToast } from '@/components/ui/use-toast'
import { DataTable } from '@/components/ui/data-table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useContentApprovals } from '@/hooks/use-admin-data'
import { createClientClient } from '@/lib/supabase/index'
import { FileText, CheckCircle, XCircle, Clock } from 'lucide-react'

interface ContentApproval {
  id: string
  content_type: 'category' | 'tag' | 'artist_profile' | 'artwork'
  content_id: string
  status: 'pending' | 'approved' | 'rejected'
  submitted_by: string
  reviewed_by: string | null
  review_notes: string | null
  created_at: string
  content: any
}

interface Column {
  header: string
  accessorKey: string
  cell?: (props: { row: { original: ContentApproval } }) => React.ReactNode
}

export default function ContentApprovalsPage() {
  const { toast } = useToast()
  const { data: approvals, loading, refresh: refreshApprovals } = useContentApprovals()

  async function handleApproval(id: string, status: 'approved' | 'rejected', notes?: string) {
    const supabase = createClientClient()
    try {
      const { error } = await supabase
        .from('content_approvals')
        .update({
          status,
          reviewed_by: (await supabase.auth.getUser()).data.user?.id,
          review_notes: notes
        })
        .eq('id', id)

      if (error) throw error

      toast({
        title: "Success",
        description: `Content ${status} successfully`,
      })

      refreshApprovals()
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${status} content`,
      })
    }
  }

  const columns: Column[] = [
    {
      header: 'Type',
      accessorKey: 'content_type',
      cell: ({ row }: { row: { original: ContentApproval } }) => (
        <Badge variant="outline">
          {row.original.content_type}
        </Badge>
      )
    },
    {
      header: 'Content',
      accessorKey: 'content',
      cell: ({ row }: { row: { original: ContentApproval } }) => {
        const content = row.original.content
        switch (row.original.content_type) {
          case 'category':
            return content?.name || 'N/A'
          case 'tag':
            return content?.name || 'N/A'
          case 'artist_profile':
            return content?.display_name || 'N/A'
          case 'artwork':
            return content?.title || 'N/A'
          default:
            return 'N/A'
        }
      }
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }: { row: { original: ContentApproval } }) => (
        <Badge
          variant={
            row.original.status === 'approved'
              ? 'default'
              : row.original.status === 'rejected'
              ? 'destructive'
              : 'secondary'
          }
        >
          {row.original.status}
        </Badge>
      )
    },
    {
      header: 'Submitted',
      accessorKey: 'created_at',
      cell: ({ row }: { row: { original: ContentApproval } }) => (
        new Date(row.original.created_at).toLocaleDateString()
      )
    },
    {
      header: 'Actions',
      accessorKey: 'id',
      cell: ({ row }: { row: { original: ContentApproval } }) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => handleApproval(row.original.id, 'approved')}
            disabled={row.original.status !== 'pending'}
          >
            Approve
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => handleApproval(row.original.id, 'rejected')}
            disabled={row.original.status !== 'pending'}
          >
            Reject
          </Button>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <FileText className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Content Approvals</h1>
          <p className="text-muted-foreground">Review and approve user-submitted content</p>
        </div>
      </div>
      
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all">
          {!loading && (!approvals || approvals.length === 0) ? (
            <Card className="p-12 text-center">
              <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Content to Review</h3>
              <p className="text-muted-foreground mb-4">
                When users submit content for approval, it will appear here.
              </p>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Refresh
              </Button>
            </Card>
          ) : (
            <DataTable
              columns={columns}
              data={approvals || []}
              loading={loading}
            />
          )}
        </TabsContent>
        
        <TabsContent value="pending">
          {!loading && (!approvals || approvals.filter(a => a.status === 'pending').length === 0) ? (
            <Card className="p-12 text-center">
              <Clock className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Pending Approvals</h3>
              <p className="text-muted-foreground mb-4">
                All content has been reviewed. New submissions will appear here.
              </p>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Refresh
              </Button>
            </Card>
          ) : (
            <DataTable
              columns={columns}
              data={approvals?.filter(a => a.status === 'pending') || []}
              loading={loading}
            />
          )}
        </TabsContent>
        
        <TabsContent value="approved">
          {!loading && (!approvals || approvals.filter(a => a.status === 'approved').length === 0) ? (
            <Card className="p-12 text-center">
              <CheckCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Approved Content</h3>
              <p className="text-muted-foreground mb-4">
                Approved content will be listed here.
              </p>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Refresh
              </Button>
            </Card>
          ) : (
            <DataTable
              columns={columns}
              data={approvals?.filter(a => a.status === 'approved') || []}
              loading={loading}
            />
          )}
        </TabsContent>
        
        <TabsContent value="rejected">
          {!loading && (!approvals || approvals.filter(a => a.status === 'rejected').length === 0) ? (
            <Card className="p-12 text-center">
              <XCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Rejected Content</h3>
              <p className="text-muted-foreground mb-4">
                Rejected content will be listed here.
              </p>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Refresh
              </Button>
            </Card>
          ) : (
            <DataTable
              columns={columns}
              data={approvals?.filter(a => a.status === 'rejected') || []}
              loading={loading}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
} 