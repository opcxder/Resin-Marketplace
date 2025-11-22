import { useState } from 'react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Search, X } from 'lucide-react'

interface BrandFiltersProps {
  onSearch: (searchTerm: string) => void
  onStatusFilter: (status: string) => void
  onReset: () => void
}

export function BrandFilters({
  onSearch,
  onStatusFilter,
  onReset,
}: BrandFiltersProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [status, setStatus] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(searchTerm)
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    onStatusFilter(value)
  }

  const handleReset = () => {
    setSearchTerm('')
    setStatus('')
    onReset()
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <form onSubmit={handleSearch} className="flex-1">
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search brands..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
      </form>

      <Select value={status} onValueChange={handleStatusChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filter by status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">All Statuses</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="approved">Approved</SelectItem>
          <SelectItem value="rejected">Rejected</SelectItem>
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        onClick={handleReset}
        className="flex items-center gap-2"
      >
        <X className="h-4 w-4" />
        Reset Filters
      </Button>
    </div>
  )
} 