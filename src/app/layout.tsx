import React from 'react'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { AuthProvider } from '@/contexts/AuthContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Martekplace - Your Marketplace for Art and Creativity',
  description: 'Discover and buy unique artworks from talented artists. Connect with creators, explore galleries, and find the perfect piece for your space.',
  keywords: [
    'art marketplace',
    'online art gallery',
    'buy art online',
    'artists',
    'artwork',
    'creative marketplace',
    'digital art',
    'paintings',
    'sculptures',
    'art collection'
  ],
  authors: [{ name: 'Martekplace Team' }],
  creator: 'Martekplace',
  publisher: 'Martekplace',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://martekplace.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Martekplace - Your Marketplace for Art and Creativity',
    description: 'Discover and buy unique artworks from talented artists. Connect with creators, explore galleries, and find the perfect piece for your space.',
    url: 'https://martekplace.com',
    siteName: 'Martekplace',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Martekplace - Art Marketplace',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Martekplace - Your Marketplace for Art and Creativity',
    description: 'Discover and buy unique artworks from talented artists. Connect with creators, explore galleries, and find the perfect piece for your space.',
    images: ['/images/og-image.jpg'],
    creator: '@martekplace',
    site: '@martekplace',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
    yandex: 'your-yandex-verification-code',
    yahoo: 'your-yahoo-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  )
} 