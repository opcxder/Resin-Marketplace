# 🎨 Martekplace - Premium Art Marketplace

A modern, full-stack art marketplace built with Next.js 14, TypeScript, and Supabase. Connect artists with art lovers in a beautiful, secure, and performant platform.

## ✨ Features

### 🎯 Core Functionality
- **Artist Profiles**: Complete artist portfolios with bio, portfolio images, and contact information
- **Artwork Management**: Upload, edit, and manage artwork with multiple images
- **Advanced Search & Filtering**: Find artworks by category, tags, price range, and artist
- **Wishlist System**: Save favorite artworks for later
- **Review System**: Rate and review artworks and artists
- **Brand Integration**: Artists can associate with brands and organizations

### 🔐 Authentication & Security
- **Secure Authentication**: Email/password with Supabase Auth
- **Role-based Access**: Admin, Artist, Brand, and User roles
- **Rate Limiting**: Advanced rate limiting with Redis
- **Input Sanitization**: XSS and SQL injection protection
- **CSRF Protection**: Cross-site request forgery prevention

### 🎨 User Experience
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Dark/Light Mode**: Theme switching with system preference detection
- **Advanced Loading States**: Skeleton components and progressive loading
- **Image Optimization**: Automatic image compression and CDN integration
- **Error Boundaries**: Graceful error handling with user-friendly messages

### 📊 Analytics & Performance
- **Performance Monitoring**: Core Web Vitals tracking
- **User Analytics**: Track user behavior and engagement
- **Caching System**: Advanced caching with Redis-like functionality
- **SEO Optimization**: Meta tags, structured data, and sitemap generation

### 🛠️ Admin Features
- **Dashboard Analytics**: Comprehensive admin dashboard with charts
- **Content Moderation**: Approve/reject artworks and artist registrations
- **User Management**: Manage users, artists, and brands
- **System Monitoring**: Error logging and performance metrics

## 🚀 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Lucide React** - Beautiful icons
- **React Hook Form** - Form handling
- **Zod** - Schema validation

### Backend & Database
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Primary database
- **Row Level Security** - Database-level security
- **Real-time subscriptions** - Live updates

### Infrastructure & Tools
- **Vercel** - Deployment platform
- **Upstash Redis** - Rate limiting and caching
- **Image Optimization** - Next.js Image component
- **ESLint & Prettier** - Code quality and formatting

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin dashboard pages
│   ├── artist/            # Artist-specific pages
│   ├── artwork/           # Artwork detail pages
│   ├── auth/              # Authentication pages
│   ├── brands/            # Brand pages
│   └── marketplace/       # Main marketplace
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components
│   ├── artwork/          # Artwork-related components
│   ├── artists/          # Artist-related components
│   ├── brands/           # Brand-related components
│   ├── marketplace/      # Marketplace components
│   └── layout/           # Layout components
├── lib/                  # Utility libraries
│   ├── supabase/         # Supabase client configuration
│   ├── cache.ts          # Caching utilities
│   ├── performance.ts    # Performance monitoring
│   ├── seo.ts           # SEO utilities
│   └── utils.ts         # General utilities
├── middleware/           # Next.js middleware
├── types/               # TypeScript type definitions
└── contexts/            # React contexts
```

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- Upstash Redis account (for rate limiting)

### Environment Variables
Create a `.env.local` file:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Redis (for rate limiting)
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd martekplace
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new Supabase project
   - Run the migration files in `supabase/migrations/`
   - Set up Row Level Security policies
   - Configure storage buckets for images

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🗄️ Database Schema

### Key Tables
- **artists** - Artist profiles and information
- **artworks** - Artwork details and metadata
- **profiles** - User profile information
- **brands** - Brand/organization information
- **artwork_categories** - Artwork categorization
- **artwork_tags** - Tagging system
- **reviews** - User reviews and ratings
- **wishlists** - User wishlist items

### Security
- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Secure file uploads with validation

## 🎨 Key Features Implementation

### Advanced Search & Filtering
- Real-time search with debouncing
- Multi-criteria filtering (category, price, tags, artist)
- URL state management for shareable search results
- Search suggestions and autocomplete

### Image Management
- Automatic image compression and optimization
- Multiple format support (WebP, JPEG, PNG)
- Responsive image loading
- CDN integration for fast delivery

### Performance Optimizations
- Server-side rendering (SSR) for SEO
- Static generation where possible
- Image lazy loading
- Code splitting and bundle optimization
- Advanced caching strategies

### Security Features
- Rate limiting on API endpoints
- Input sanitization and validation
- XSS and SQL injection protection
- Secure file upload handling
- CSRF token validation

## 🚀 Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Environment Setup
- Production Supabase project
- Upstash Redis for production
- Custom domain configuration
- SSL certificates (handled by Vercel)

## 📈 Performance & Monitoring

### Core Web Vitals
- **LCP**: Optimized with image loading and caching
- **FID**: Minimal JavaScript and efficient event handling
- **CLS**: Stable layouts with proper image dimensions

### Analytics
- User behavior tracking
- Performance metrics collection
- Error logging and monitoring
- Conversion funnel analysis

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Supabase** for the amazing backend platform
- **Vercel** for seamless deployment
- **Tailwind CSS** for the beautiful design system
- **Radix UI** for accessible components
- **Next.js** team for the excellent framework

---

**Built with ❤️ for the art community**