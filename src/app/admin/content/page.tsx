'use client'

import { useEffect, useState } from 'react'
import { createClientClient } from '@/lib/supabase/index'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
import { Search, Edit, Save, X } from 'lucide-react'

interface Content {
  id: string
  key: string
  title: string
  content: string
  updated_at: string
  is_editing?: boolean
}

export default function AdminContent() {
  const [contents, setContents] = useState<Content[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [editingContent, setEditingContent] = useState<Content | null>(null)

  useEffect(() => {
    loadContents()
  }, [])

  async function loadContents() {
    const supabase = createClientClient()
    const { data, error } = await supabase
      .from('site_content')
      .select('*')
      .order('key')

    if (error) {
      toast.error('Failed to load content')
      return
    }

    setContents(data || [])
    setIsLoading(false)
  }

  function handleEdit(content: Content) {
    setEditingContent(content)
    setContents(contents.map(c => 
      c.id === content.id ? { ...c, is_editing: true } : c
    ))
  }

  function handleCancel(content: Content) {
    setEditingContent(null)
    setContents(contents.map(c => 
      c.id === content.id ? { ...c, is_editing: false } : c
    ))
  }

  async function handleSave(content: Content) {
    const supabase = createClientClient()
    const { error } = await supabase
      .from('site_content')
      .update({
        title: content.title,
        content: content.content
      })
      .eq('id', content.id)

    if (error) {
      toast.error('Failed to save content')
      return
    }

    toast.success('Content saved successfully')
    setEditingContent(null)
    setContents(contents.map(c => 
      c.id === content.id ? { ...c, is_editing: false } : c
    ))
    loadContents()
  }

  const filteredContents = contents.filter(content =>
    content.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    content.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Content Management</h1>
        <p className="text-muted-foreground">
          Manage site content and text
        </p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search content..."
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
              <TableHead>Key</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : filteredContents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No content found
                </TableCell>
              </TableRow>
            ) : (
              filteredContents.map((content) => (
                <TableRow key={content.id}>
                  <TableCell className="font-medium">{content.key}</TableCell>
                  <TableCell>
                    {content.is_editing ? (
                      <Input
                        value={content.title}
                        onChange={(e) => {
                          setContents(contents.map(c =>
                            c.id === content.id
                              ? { ...c, title: e.target.value }
                              : c
                          ))
                        }}
                      />
                    ) : (
                      content.title
                    )}
                  </TableCell>
                  <TableCell>
                    {content.is_editing ? (
                      <Textarea
                        value={content.content}
                        onChange={(e) => {
                          setContents(contents.map(c =>
                            c.id === content.id
                              ? { ...c, content: e.target.value }
                              : c
                          ))
                        }}
                      />
                    ) : (
                      content.content
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(content.updated_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {content.is_editing ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSave(content)}
                          >
                            <Save className="h-4 w-4 mr-1" />
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCancel(content)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(content)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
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