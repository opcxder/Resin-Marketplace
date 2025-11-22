'use client'

import Link from 'next/link'
import { ChevronRight, Home, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  showBackButton?: boolean
}

export function Breadcrumb({ items, showBackButton = true }: BreadcrumbProps) {
  const router = useRouter()

  return (
    <div className="bg-[#F5F5F0] border-b border-[#E5E5E0]">
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center space-x-2 text-sm text-[#666666]">
          {showBackButton && (
            <button
              onClick={() => router.back()}
              className="flex items-center hover:text-[#333333] mr-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </button>
          )}
          <Link href="/" className="hover:text-[#333333]">
            <Home className="h-4 w-4" />
          </Link>
          {items.map((item, index) => (
            <div key={index} className="flex items-center">
              <ChevronRight className="h-4 w-4" />
              {item.href ? (
                <Link href={item.href} className="hover:text-[#333333]">
                  {item.label}
                </Link>
              ) : (
                <span className="text-[#333333]">{item.label}</span>
              )}
            </div>
          ))}
        </nav>
      </div>
    </div>
  )
} 