import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import type { Database } from '@/types/supabase'

// Define public routes that don't require authentication
const publicRoutes = [
  '/',
  '/auth/sign-in',
  '/auth/sign-up',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/marketplace',
  '/browse',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/artwork',
  '/artists',
  '/artist',
  '/category',
  '/tag',
  '/maintenance'
]

// Define routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/wishlist',
  '/purchase',
  '/messages',
  '/artist/register',
  '/artist/dashboard',
  '/admin'
]

export async function middleware(request: NextRequest) {
  const res = NextResponse.next()
  // Use middleware-aware Supabase client that binds to request/response cookies
  const supabase = createMiddlewareClient<Database>({ req: request, res })
  
  // Add security headers
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('X-Content-Type-Options', 'nosniff')
  res.headers.set('Referrer-Policy', 'origin-when-cross-origin')
  res.headers.set('X-XSS-Protection', '1; mode=block')
  
  // Check auth status
  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Check if the site is in maintenance mode (with caching)
  let isMaintenanceMode = false
  try {
    const { data: settings } = await supabase
      .from('site_settings')
      .select('maintenance_mode')
      .single()
    
    isMaintenanceMode = settings?.maintenance_mode || false
  } catch (error) {
    // If site_settings table doesn't exist, assume not in maintenance mode
    console.warn('site_settings table not found, assuming not in maintenance mode')
  }

  const path = request.nextUrl.pathname

  // Check if the route is public
  const isPublicRoute = publicRoutes.some(route => 
    path === route || path.startsWith(`${route}/`)
  )

  // Check if the route is protected
  const isProtectedRoute = protectedRoutes.some(route => 
    path === route || path.startsWith(`${route}/`)
  )

  // Allow access to public routes
  if (isPublicRoute) {
    return res
  }

  // Redirect to sign-in if trying to access protected route without authentication
  if (isProtectedRoute && !session) {
    const redirectUrl = new URL('/auth/sign-in', request.url)
    redirectUrl.searchParams.set('redirectTo', path)
    return NextResponse.redirect(redirectUrl)
  }

  // Get user profile for role check
  let profile = null
  if (session?.user?.id) {
    const { data: profileData, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()
    
    if (!error) {
      profile = profileData
    }
  }

  // Handle role-based access
  if (path.startsWith('/admin') && profile?.role !== 'admin') {
    return NextResponse.redirect(new URL('/marketplace', request.url))
  }

  if (path.startsWith('/artist/dashboard') && profile?.role !== 'artist') {
    return NextResponse.redirect(new URL('/marketplace', request.url))
  }

  // If the site is in maintenance mode and the user is not an admin
  if (isMaintenanceMode && (!session || profile?.role !== 'admin')) {
    // Allow access to the maintenance page and API routes
    if (
      path === '/maintenance' ||
      path.startsWith('/api/')
    ) {
      return res
    }

    // Redirect all other requests to the maintenance page
    return NextResponse.redirect(new URL('/maintenance', request.url))
  }

  return res
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}