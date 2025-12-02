'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { BackButton } from '@/components/ui/back-button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Image as ImageIcon,
  Settings,
  User,
  LogOut,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/artist/dashboard', icon: LayoutDashboard },
  { name: 'Artworks', href: '/artist/artworks', icon: ImageIcon },
  { name: 'Profile', href: '/artist/profile', icon: User },
  { name: 'Settings', href: '/artist/settings', icon: Settings },
];

export default function ArtistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isArtist, isLoading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    // Redirect unauthenticated users to sign-in, and non-artist users to marketplace
    if (!user) {
      router.push('/auth/sign-in');
      return;
    }
    if (!isArtist) {
      router.push('/marketplace');
      return;
    }
  }, [isLoading, user, isArtist, router]);

  if (isLoading) {
    return null;
  }

  if (!user || !isArtist) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* Sidebar */}
        <div className="hidden md:flex md:w-64 md:flex-col">
          <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto bg-card border-r">
            <div className="flex items-center flex-shrink-0 px-4">
              <BackButton />
              <h1 className="text-xl font-semibold">Artist Dashboard</h1>
            </div>
            <div className="mt-5 flex-grow flex flex-col">
              <nav className="flex-1 px-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'group flex items-center px-2 py-2 text-sm font-medium rounded-md',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )}
                    >
                      <item.icon
                        className={cn(
                          'mr-3 h-5 w-5',
                          isActive
                            ? 'text-primary-foreground'
                            : 'text-muted-foreground group-hover:text-accent-foreground'
                        )}
                        aria-hidden="true"
                      />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-auto p-4">
                <button
                  onClick={() => signOut()}
                  className="flex items-center w-full px-2 py-2 text-sm font-medium text-muted-foreground hover:text-accent-foreground hover:bg-accent rounded-md"
                >
                  <LogOut className="mr-3 h-5 w-5" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <main className="flex-1 relative overflow-y-auto focus:outline-none">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}