# Components Documentation

This directory contains all reusable UI components for the Martekplace application.

## Component Structure

```
src/components/
├── auth/           # Authentication components
├── artwork/        # Artwork-related components
├── artists/        # Artist-related components
├── brands/         # Brand-related components
├── home/           # Homepage components
├── layout/         # Layout components
├── marketplace/    # Marketplace components
├── navigation/     # Navigation components
└── ui/             # Base UI components
```

## Component Guidelines

### 1. Component Naming
- Use PascalCase for component names
- Use descriptive names that indicate the component's purpose
- Examples: `ArtworkCard`, `SignInForm`, `MobileMenu`

### 2. Props Interface
- Always define a TypeScript interface for component props
- Use descriptive prop names
- Include JSDoc comments for complex props

```typescript
interface ArtworkCardProps {
  /** Artwork data object */
  artwork: Artwork
  /** Whether to show the artist name */
  showArtist?: boolean
  /** Callback when artwork is clicked */
  onArtworkClick?: (artwork: Artwork) => void
}
```

### 3. Component Structure
- Export the component as default
- Use forwardRef for components that need ref forwarding
- Include displayName for debugging

```typescript
const ArtworkCard = forwardRef<HTMLDivElement, ArtworkCardProps>(
  ({ artwork, showArtist = true, onArtworkClick }, ref) => {
    // Component implementation
  }
)

ArtworkCard.displayName = 'ArtworkCard'
export default ArtworkCard
```

### 4. Styling
- Use Tailwind CSS classes
- Follow the design system guidelines
- Use responsive design patterns
- Include hover and focus states

### 5. Accessibility
- Include proper ARIA labels
- Use semantic HTML elements
- Ensure keyboard navigation works
- Test with screen readers

## Component Categories

### UI Components (`/ui`)
Base components that can be used throughout the application.

- **Button**: Various button styles and sizes
- **Input**: Form input components
- **Card**: Container components
- **Modal**: Dialog and modal components
- **LoadingSpinner**: Loading state indicators
- **ErrorFallback**: Error boundary fallback UI

### Layout Components (`/layout`)
Components that define the overall page structure.

- **Layout**: Main application layout
- **Navbar**: Top navigation bar
- **Footer**: Page footer
- **Breadcrumb**: Navigation breadcrumbs
- **ContentContainer**: Content wrapper with consistent spacing

### Authentication Components (`/auth`)
Components related to user authentication.

- **SignInForm**: User sign-in form
- **SignUpForm**: User registration form
- **PrivateRoute**: Route protection component

### Artwork Components (`/artwork`)
Components for displaying and managing artworks.

- **ArtworkCard**: Artwork display card
- **ArtworkForm**: Artwork creation/editing form
- **ArtworkCategories**: Category selection component
- **ReviewForm**: Artwork review form
- **ReviewList**: List of artwork reviews

### Artist Components (`/artists`)
Components for artist-related functionality.

- **ArtistGrid**: Grid layout for artist cards
- **ArtistCard**: Individual artist display card

### Brand Components (`/brands`)
Components for brand management.

- **BrandCard**: Brand display card
- **BrandForm**: Brand creation/editing form
- **BrandVerification**: Brand verification status
- **BrandAnalytics**: Brand performance metrics

### Marketplace Components (`/marketplace`)
Components for the marketplace functionality.

- **ArtworkGrid**: Grid layout for artworks
- **Filters**: Filtering sidebar
- **FilterSidebar**: Mobile filter sidebar

## Usage Examples

### Basic Component Usage
```typescript
import ArtworkCard from '@/components/artwork/ArtworkCard'

function ArtworkList({ artworks }: { artworks: Artwork[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {artworks.map(artwork => (
        <ArtworkCard
          key={artwork.id}
          artwork={artwork}
          showArtist={true}
          onArtworkClick={(artwork) => console.log('Clicked:', artwork)}
        />
      ))}
    </div>
  )
}
```

### Form Component Usage
```typescript
import ArtworkForm from '@/components/artwork/ArtworkForm'

function CreateArtwork() {
  const handleSubmit = async (data: ArtworkFormData) => {
    // Handle form submission
    console.log('Artwork data:', data)
  }

  return (
    <ArtworkForm
      onSubmit={handleSubmit}
      isSubmitting={false}
    />
  )
}
```

## Testing

Each component should have corresponding test files:

```
src/components/
├── artwork/
│   ├── ArtworkCard.tsx
│   └── ArtworkCard.test.tsx
```

### Test Structure
```typescript
import { render, screen } from '@testing-library/react'
import ArtworkCard from './ArtworkCard'

describe('ArtworkCard', () => {
  it('renders artwork information correctly', () => {
    const mockArtwork = {
      id: '1',
      title: 'Test Artwork',
      price: 100,
      images: ['image1.jpg']
    }

    render(<ArtworkCard artwork={mockArtwork} />)
    
    expect(screen.getByText('Test Artwork')).toBeInTheDocument()
    expect(screen.getByText('$100')).toBeInTheDocument()
  })
})
```

## Performance Considerations

- Use React.memo for components that receive stable props
- Implement proper loading states
- Use lazy loading for heavy components
- Optimize images and assets

## Accessibility Checklist

- [ ] Proper ARIA labels
- [ ] Keyboard navigation support
- [ ] Screen reader compatibility
- [ ] Color contrast compliance
- [ ] Focus management
- [ ] Semantic HTML structure
