
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, ArrowRight } from 'lucide-react';

const artworks = [
  {
    id: 1,
    title: 'Ocean Waves Resin Art',
    artist: 'Amelia Parker',
    price: '$249.99',
    image: 'https://images.unsplash.com/photo-1615529162924-f8605388461d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8cmVzaW4lMjBhcnR8ZW58MHx8MHx8fDA%3D',
    isWishlisted: false,
  },
  {
    id: 2,
    title: 'Geode Resin Wall Art',
    artist: 'Michael Stevens',
    price: '$189.99',
    image: 'https://images.unsplash.com/photo-1602910344008-22f323cc1817?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8cmVzaW4lMjBhcnR8ZW58MHx8MHx8fDA%3D',
    isWishlisted: true,
  },
  {
    id: 3,
    title: 'Marble Effect Coasters',
    artist: 'Sophie Williams',
    price: '$49.99',
    image: 'https://images.unsplash.com/photo-1597857416566-c39fa356e6bb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzR8fHJlc2luJTIwYXJ0fGVufDB8fDB8fHww',
    isWishlisted: false,
  },
  {
    id: 4,
    title: 'Abstract Resin Painting',
    artist: 'David Chen',
    price: '$299.99',
    image: 'https://images.unsplash.com/photo-1578301978162-7e6c50c9b1e7?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NDJ8fHJlc2luJTIwYXJ0fGVufDB8fDB8fHww',
    isWishlisted: false,
  },
];

const FeaturedArtworks = () => {
  const [wishlistedItems, setWishlistedItems] = React.useState<number[]>(
    artworks.filter(item => item.isWishlisted).map(item => item.id)
  );

  const toggleWishlist = (id: number) => {
    setWishlistedItems(prev => 
      prev.includes(id) 
        ? prev.filter(itemId => itemId !== id)
        : [...prev, id]
    );
  };

  return (
    <section className="py-16 bg-resin-100">
      <div className="container">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-serif mb-4">Featured Artworks</h2>
            <p className="text-muted-foreground">
              Hand-picked selections showcasing exceptional resin craftsmanship
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/marketplace" className="hidden md:flex items-center">
              View All
              <ArrowRight size={16} className="ml-2" />
            </Link>
          </Button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {artworks.map((artwork) => (
            <Card key={artwork.id} className="overflow-hidden border-0 hover-card">
              <div className="relative">
                <Link to={`/artwork/${artwork.id}`}>
                  <img 
                    src={artwork.image} 
                    alt={artwork.title}
                    className="w-full h-[280px] object-cover"
                  />
                </Link>
                <button 
                  className={`absolute top-4 right-4 p-2 rounded-full ${
                    wishlistedItems.includes(artwork.id) 
                      ? 'bg-resin-500 text-white' 
                      : 'bg-white/80 text-foreground'
                  }`}
                  onClick={() => toggleWishlist(artwork.id)}
                >
                  <Heart 
                    size={20} 
                    className={wishlistedItems.includes(artwork.id) ? 'fill-white' : ''} 
                  />
                </button>
              </div>
              <CardContent className="p-4">
                <Link to={`/artwork/${artwork.id}`} className="hover:text-resin-500 transition-colors">
                  <h3 className="font-medium text-lg">{artwork.title}</h3>
                </Link>
                <Link to={`/artist/${artwork.artist}`} className="text-sm text-muted-foreground hover:text-resin-500 transition-colors">
                  by {artwork.artist}
                </Link>
                <p className="font-medium mt-2">{artwork.price}</p>
              </CardContent>
              <CardFooter className="p-4 pt-0 flex gap-2">
                <Button asChild className="w-full bg-resin-500 hover:bg-resin-600">
                  <Link to={`/contact/${artwork.id}`}>
                    Contact Artist
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="mt-8 text-center md:hidden">
          <Button asChild variant="outline">
            <Link to="/marketplace">
              View All Artworks
              <ArrowRight size={16} className="ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedArtworks;
