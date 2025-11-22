
import React from 'react';
import { 
  ShoppingBag, 
  Upload, 
  CheckCircle, 
  MessageCircle 
} from 'lucide-react';

const steps = [
  {
    icon: Upload,
    title: 'Artists Upload Artwork',
    description: 'Talented resin artists submit their unique creations to our platform.',
    color: 'bg-resin-200',
  },
  {
    icon: CheckCircle,
    title: 'Curated Selection',
    description: 'We review and approve high-quality pieces to ensure premium standards.',
    color: 'bg-resin-300',
  },
  {
    icon: ShoppingBag,
    title: 'Discover & Select',
    description: 'Browse the marketplace and find the perfect resin artwork for your space.',
    color: 'bg-resin-400',
  },
  {
    icon: MessageCircle,
    title: 'Connect With Artists',
    description: 'Contact artists directly to purchase and arrange delivery of your chosen piece.',
    color: 'bg-resin-500',
  },
];

const HowItWorks = () => {
  return (
    <section className="py-16">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-serif mb-4">How It Works</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our marketplace connects resin artists with art enthusiasts in a simple, transparent process
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              <div className={`${step.color} p-5 rounded-full mb-6`}>
                <step.icon size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-medium mb-3">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 p-8 bg-resin-100 rounded-lg text-center">
          <h3 className="text-2xl font-serif mb-4">Ready to Get Started?</h3>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
            Join our community of resin artists and art enthusiasts today. Whether you're looking to showcase your work or find unique pieces, we've got you covered.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="/marketplace" className="btn-primary">
              Browse Marketplace
            </a>
            <a href="/artist/register" className="btn-secondary">
              Join as an Artist
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
