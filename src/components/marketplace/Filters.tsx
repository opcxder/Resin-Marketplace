'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import type { Database } from '@/types/supabase'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { X } from 'lucide-react'

type Category = Database['public']['Tables']['artwork_categories']['Row']
type Tag = Database['public']['Tables']['artwork_tags']['Row']

interface FilterState {
  searchQuery?: string
  category?: string
  tags: string[]
  minPrice?: number
  maxPrice?: number
  sortBy: 'newest' | 'popular' | 'price_asc' | 'price_desc'
  style?: string
  medium?: string
}

interface FiltersProps {
  categories: Category[]
  tags: Tag[]
  filters: FilterState
  onChange: (filters: FilterState) => void
}

export function Filters({ categories, tags, filters, onChange }: FiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [localFilters, setLocalFilters] = useState<FilterState>(filters)
  const [isPriceInputFocused, setIsPriceInputFocused] = useState(false)

  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  useEffect(() => {
    const params = new URLSearchParams()

    if (localFilters.category) {
      params.set('category', localFilters.category)
    }

    localFilters.tags.forEach(tag => {
      params.append('tag', tag)
    })

    if (localFilters.sortBy) {
      params.set('sortBy', localFilters.sortBy)
    }

    if (localFilters.style) {
      params.set('style', localFilters.style)
    }

    if (localFilters.medium) {
      params.set('medium', localFilters.medium)
    }

    router.push(`?${params.toString()}`, { scroll: false })
  }, [
    localFilters.category,
    localFilters.tags,
    localFilters.sortBy,
    localFilters.style,
    localFilters.medium
  ])

  function handleCategoryChange(categoryId: string) {
    onChange({
      ...localFilters,
      category: categoryId === localFilters.category ? undefined : categoryId
    })
  }

  function handleTagToggle(tagId: string) {
    onChange({
      ...localFilters,
      tags: localFilters.tags.includes(tagId)
        ? localFilters.tags.filter(id => id !== tagId)
        : [...localFilters.tags, tagId]
    })
  }

  const handlePriceChange = (values: number[]) => {
    onChange({
      ...localFilters,
      minPrice: values[0],
      maxPrice: values[1]
    })
  }

  const handlePriceFocus = () => {
    setIsPriceInputFocused(true)
  }

  const handlePriceBlur = () => {
    setIsPriceInputFocused(false)
    updatePriceInURL()
  }

  const updatePriceInURL = () => {
    if (!isPriceInputFocused) {
      const params = new URLSearchParams(searchParams.toString())
      
      if (localFilters.minPrice !== undefined) {
        params.set('minPrice', localFilters.minPrice.toString())
      } else {
        params.delete('minPrice')
      }

      if (localFilters.maxPrice !== undefined) {
        params.set('maxPrice', localFilters.maxPrice.toString())
      } else {
        params.delete('maxPrice')
      }

      router.push(`?${params.toString()}`, { scroll: false })
    }
  }

  function handleSortChange(value: FilterState['sortBy']) {
    onChange({
      ...localFilters,
      sortBy: value
    })
  }

  function handleReset() {
    onChange({
      searchQuery: undefined,
      category: undefined,
      tags: [],
      minPrice: undefined,
      maxPrice: undefined,
      sortBy: 'newest',
      style: undefined,
      medium: undefined
    })
  }

  const styles = [
    'Abstract',
    'Realism',
    'Impressionism',
    'Contemporary',
    'Minimalist'
  ]

  const handleStyleChange = (style: string) => {
    onChange({
      ...localFilters,
      style: localFilters.style === style ? undefined : style
    })
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">Filters</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-gray-600 hover:text-gray-900"
          >
            <X className="h-4 w-4 mr-2" />
            Clear all
          </Button>
        </div>

        <div className="relative">
          <Input
            type="text"
            placeholder="Search artworks..."
            value={localFilters.searchQuery || ''}
            onChange={(e) => onChange({ ...localFilters, searchQuery: e.target.value })}
            className="w-full bg-white border-gray-200 focus:border-gray-300"
          />
        </div>
      </div>

      <div>
        <Label className="text-gray-900 mb-2">Sort By</Label>
        <Select
          value={localFilters.sortBy}
          onValueChange={handleSortChange}
        >
          <SelectTrigger className="bg-white border-gray-200">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="popular">Most Popular</SelectItem>
            <SelectItem value="price_asc">Price: Low to High</SelectItem>
            <SelectItem value="price_desc">Price: High to Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Accordion type="single" collapsible className="space-y-4">
        <AccordionItem value="categories" className="border-gray-200">
          <AccordionTrigger className="text-gray-900 hover:text-gray-700">
            Categories
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {categories.map(category => (
                <div
                  key={category.id}
                  className="flex items-center"
                >
                  <Button
                    variant={localFilters.category === category.id ? "default" : "outline"}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => handleCategoryChange(category.id)}
                  >
                    {category.name}
                  </Button>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="tags" className="border-gray-200">
          <AccordionTrigger className="text-gray-900 hover:text-gray-700">
            Tags
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <Button
                  key={tag.id}
                  variant={localFilters.tags.includes(tag.id) ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTagToggle(tag.id)}
                >
                  {tag.name}
                </Button>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="style" className="border-gray-200">
          <AccordionTrigger className="text-gray-900 hover:text-gray-700">
            Style
          </AccordionTrigger>
          <AccordionContent>
            <div className="mt-2 space-y-2">
              {styles.map(style => (
                <div key={style} className="flex items-center space-x-2">
                  <Checkbox
                    id={style}
                    checked={localFilters.style === style}
                    onCheckedChange={() => handleStyleChange(style)}
                  />
                  <Label htmlFor={style} className="text-[#666666]">
                    {style}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="medium" className="border-gray-200">
          <AccordionTrigger className="text-gray-900 hover:text-gray-700">
            Medium
          </AccordionTrigger>
          <AccordionContent>
            <Select
              value={localFilters.medium || 'all'}
              onValueChange={(value) => onChange({ ...localFilters, medium: value === 'all' ? undefined : value })}
            >
              <SelectTrigger className="bg-white border-gray-200">
                <SelectValue placeholder="Select medium" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Mediums</SelectItem>
                <SelectItem value="oil">Oil</SelectItem>
                <SelectItem value="acrylic">Acrylic</SelectItem>
                <SelectItem value="watercolor">Watercolor</SelectItem>
                <SelectItem value="digital">Digital</SelectItem>
                <SelectItem value="mixed_media">Mixed Media</SelectItem>
              </SelectContent>
            </Select>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price" className="border-gray-200">
          <AccordionTrigger className="text-gray-900 hover:text-gray-700">
            Price Range
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4">
              <Slider
                min={0}
                max={10000}
                step={100}
                value={[localFilters.minPrice || 0, localFilters.maxPrice || 10000]}
                onValueChange={handlePriceChange}
                className="mt-2"
              />
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>${localFilters.minPrice || 0}</span>
                <span>${localFilters.maxPrice || 10000}</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}