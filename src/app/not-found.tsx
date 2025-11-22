import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-6 bg-beige-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-beige-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-beige-800 mb-4">
          Page Not Found
        </h2>
        <p className="text-beige-700 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button 
          asChild
          size="lg"
          className="bg-beige-600 hover:bg-beige-700 text-white"
        >
          <Link href="/">
            Return Home
          </Link>
        </Button>
      </div>
    </div>
  )
} 