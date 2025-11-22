'use client'

import { useEffect, useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { useArtworks } from '@/hooks/use-admin-data'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Search, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

interface Artwork {
  id: string
  title: string
  artist: {
    display_name: string
    email: string
  }
  price: number
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export default function AdminArtworks() {
  const { data: artworksData, loading: isLoading, refresh: refreshArtworks } = useArtworks()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  // Transform the data to match our Artwork interface
  const artworks = (artworksData || []).map(artwork => ({
    ...artwork,
    artist: {
      display_name: artwork.artist?.full_name || '',
      email: artwork.artist?.email || ''
    }
  }))

  async function handleStatusChange(artworkId: string, newStatus: 'approved' | 'rejected') {
    const supabase = createClientClient()
    const { error } = await supabase
      .from('artworks')
      .update({ status: newStatus })
      .eq('id', artworkId)

    if (error) {
      toast.error('Failed to update artwork status')
      return
    }

    toast.success(`Artwork ${newStatus}`)
    refreshArtworks()
  }

  const filteredArtworks = artworks.filter(artwork =>
    artwork.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    artwork.artist.display_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Filter by status if not 'all'
  const statusFilteredArtworks = statusFilter === 'all' 
    ? filteredArtworks 
    : filteredArtworks.filter(artwork => artwork.status === statusFilter)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Artwork Management</h1>
        <p className="text-muted-foreground">
          Review and manage artwork submissions
        </p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search artworks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Artist</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : statusFilteredArtworks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  No artworks found
                </TableCell>
              </TableRow>
            ) : (
              statusFilteredArtworks.map((artwork) => (
                <TableRow key={artwork.id}>
                  <TableCell className="font-medium">{artwork.title}</TableCell>
                  <TableCell>
                    <div>
                      <div>{artwork.artist.display_name}</div>
                      <div className="text-sm text-muted-foreground">
                        {artwork.artist.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>${artwork.price.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        artwork.status === 'approved'
                          ? 'default'
                          : artwork.status === 'rejected'
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {artwork.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(artwork.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {artwork.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(artwork.id, 'approved')}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(artwork.id, 'rejected')}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
} 