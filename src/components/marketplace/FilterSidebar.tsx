'use client'

import React from 'react'
import { Slider } from '@/components/ui/slider'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'

interface FilterSidebarProps {
  onFilterChange: (filters: {
    priceRange: [number, number]
  }) => void
  initialPriceRange: [number, number]
}

export default function FilterSidebar({ 
  onFilterChange,
  initialPriceRange = [0, 1000]
}: FilterSidebarProps) {
  const [priceRange, setPriceRange] = React.useState<[number, number]>(initialPriceRange)

  const handlePriceChange = (value: number[]) => {
    const newRange: [number, number] = [value[0], value[1]]
    setPriceRange(newRange)
    onFilterChange({ priceRange: newRange })
  }

  const handleClearFilters = () => {
    setPriceRange([0, 1000])
    onFilterChange({ priceRange: [0, 1000] })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-4">Filters</h2>
        <Button 
          variant="outline" 
          className="w-full"
          onClick={handleClearFilters}
        >
          Clear All Filters
        </Button>
      </div>

      <Accordion type="single" collapsible defaultValue="price">
        <AccordionItem value="price">
          <AccordionTrigger>Price Range</AccordionTrigger>
          <AccordionContent>
            <div className="px-2 pt-4">
              <Slider
                defaultValue={[priceRange[0], priceRange[1]]}
                max={1000}
                step={10}
                onValueChange={handlePriceChange}
              />
              <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                <span>${priceRange[0]}</span>
                <span>${priceRange[1]}</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
