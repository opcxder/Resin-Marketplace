'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { BackButton } from '@/components/ui/back-button'
import {
  LayoutDashboard,
  Image as ImageIcon,
  Users,
  Settings,
  FileText,
  LogOut,
  MessageSquare,
  Ban
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const adminNavItems = [
  {
    title: 'Dashboard',
    href: '/admin/dashboard',
    icon: LayoutDashboard
  },
  {
    title: 'Artworks',
    href: '/admin/artworks',
    icon: ImageIcon
  },
  {
    title: 'Users',
    href: '/admin/users',
    icon: Users
  },
  {
    title: 'Content Approvals',
    href: '/admin/content-approvals',
    icon: FileText
  },
  {
    title: 'Messages',
    href: '/admin/messages',
    icon: MessageSquare
  },
  {
    title: 'Ban Logs',
    href: '/admin/ban-logs',
    icon: Ban
  },
  {
    title: 'Content',
    href: '/admin/content',
    icon: FileText
  },
  {
    title: 'Settings',
    href: '/admin/settings',
    icon: Settings
  }
]

export default function AdminLayout({
  children
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { isAdmin, isLoading, signOut } = useAuth()

  useEffect(() => {
    if (isLoading) return
    if (!isAdmin) {
      router.push('/')
    }
  }, [isAdmin, isLoading, router])

  if (isLoading) {
    return null
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-card border-r">
          <div className="p-4">
            <h2 className="text-xl font-bold">Admin Panel</h2>
          </div>
          <nav className="space-y-1 p-2">
            {adminNavItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                >
                  <Icon className="h-4 w-4" />
                  {item.title}
                </Link>
              )
            })}
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={async () => {
                try {
                  await signOut()
                } catch (error) {
                  console.error('Logout error:', error)
                }
              }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <BackButton fallbackUrl="/" />
          {children}
        </main>
      </div>
    </div>
  )
}