'use client'

import { useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { useUsers } from '@/hooks/use-admin-data'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { Search, Ban, Shield, User } from 'lucide-react'

interface User {
  id: string
  email: string
  name: string
  role: 'user' | 'artist' | 'admin'
  is_banned: boolean
  created_at: string
  artworks_count: number
}

export default function AdminUsers() {
  const { data: usersData, loading: isLoading, refresh: refreshUsers } = useUsers()
  const [searchQuery, setSearchQuery] = useState('')

  // Transform the data to match our User interface
  const users = (usersData || []).map(user => ({
    ...user,
    name: user.full_name || '',
    artworks_count: user.artworks?.length || 0,
    is_banned: user.is_banned || false
  }))

  async function handleBanUser(userId: string) {
    const supabase = createClientClient()
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: true })
      .eq('id', userId)

    if (error) {
      toast.error('Failed to ban user')
      return
    }

    toast.success('User banned successfully')
    refreshUsers()
  }

  async function handleUnbanUser(userId: string) {
    const supabase = createClientClient()
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: false })
      .eq('id', userId)

    if (error) {
      toast.error('Failed to unban user')
      return
    }

    toast.success('User unbanned successfully')
    refreshUsers()
  }

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">User Management</h1>
        <p className="text-muted-foreground">
          Manage user accounts and permissions
        </p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Artworks</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.artworks_count}</TableCell>
                  <TableCell>
                    <Badge
                      variant={user.is_banned ? 'destructive' : 'default'}
                    >
                      {user.is_banned ? 'Banned' : 'Active'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(user.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {user.is_banned ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUnbanUser(user.id)}
                        >
                          <Shield className="h-4 w-4 mr-1" />
                          Unban
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleBanUser(user.id)}
                        >
                          <Ban className="h-4 w-4 mr-1" />
                          Ban
                        </Button>
                      )}
                    </div>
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