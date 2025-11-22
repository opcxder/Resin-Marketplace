
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

const Hero = () => {
  return (
    <section className="py-12 md:py-20">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 animate-fade-in">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-medium leading-tight">
              Discover Unique <span className="text-resin-500">Resin Artwork</span> From Talented Artists
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground">
              Explore a curated collection of handcrafted resin art pieces, connecting directly with the artists who create them.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button asChild size="lg" className="bg-resin-500 hover:bg-resin-600">
                <Link to="/marketplace">
                  Explore Marketplace
                  <ArrowRight size={18} className="ml-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" >
                <Link to="/artist/register">
                  Join as an Artist
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative h-[400px] md:h-[500px] rounded-lg overflow-hidden shadow-xl">
            <img 
              src="/images/hero-bg.png" 
              alt="Resin artwork samples" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/80 backdrop-blur-sm rounded-lg">
              <p className="font-serif text-lg">Ocean Waves Resin Art</p>
              <p className="text-sm text-muted-foreground">By Amelia Parker</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
