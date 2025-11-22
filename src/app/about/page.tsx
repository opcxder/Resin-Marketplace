'use client'

import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { ContentContainer } from '@/components/layout/ContentContainer'

export default function AboutPage() {
  return (
    <>
      <Breadcrumb items={[
        { label: 'About Us' }
      ]} />
      
      <ContentContainer>
        <div className="prose max-w-none">
          <h1 className="text-3xl font-bold mb-6 text-[#333333]">About Martekplace</h1>
          
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-[#333333]">Our Story</h2>
            <p className="mb-4 text-[#666666]">
              Martekplace was founded with a simple mission: to connect artists with art lovers
              in a meaningful way. We believe that art should be accessible to everyone, and
              artists should be fairly compensated for their work.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-[#333333]">Our Values</h2>
            <ul className="list-disc pl-6 mb-4 space-y-2 text-[#666666]">
              <li>Supporting artists and their creative journey</li>
              <li>Providing a safe and secure marketplace</li>
              <li>Ensuring fair pricing and transactions</li>
              <li>Promoting art education and appreciation</li>
              <li>Building a community of art enthusiasts</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-[#333333]">Our Team</h2>
            <p className="mb-4 text-[#666666]">
              We are a diverse team of art lovers, technologists, and entrepreneurs
              dedicated to making the art world more accessible and inclusive.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-[#333333]">Join Our Community</h2>
            <p className="mb-4 text-[#666666]">
              Whether you're an artist looking to showcase your work or an art lover
              searching for your next piece, we welcome you to join our growing
              community.
            </p>
            <div className="flex space-x-4">
              <a
                href="/artist/signup"
                className="bg-[#D4D4CC] text-[#333333] py-2 px-4 rounded-md hover:bg-[#C4C4BC] transition-colors"
              >
                Become an Artist
              </a>
              <a
                href="/signup"
                className="bg-[#D4D4CC] text-[#333333] py-2 px-4 rounded-md hover:bg-[#C4C4BC] transition-colors"
              >
                Join as Collector
              </a>
            </div>
          </section>
        </div>
      </ContentContainer>
    </>
  )
} 