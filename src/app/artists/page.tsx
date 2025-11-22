import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { ContentContainer } from '@/components/layout/ContentContainer'
import { ArtistGrid } from '@/components/artists/ArtistGrid'

export default function ArtistsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Breadcrumb items={[
          { label: 'Artists' }
        ]} />
      </div>
      <h1 className="text-3xl font-bold mb-8">Featured Artists</h1>
      <ArtistGrid />
    </div>
  )
} 