import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { ContentContainer } from '@/components/layout/ContentContainer'

export default function ArtistGuidelinesPage() {
  return (
    <>
      <Breadcrumb items={[
        { label: 'Artist', href: '/artist' },
        { label: 'Guidelines' }
      ]} />
      
      <ContentContainer>
        <div className="prose max-w-none">
          <h1 className="text-3xl font-bold mb-6">Artist Guidelines</h1>
          
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Quality Standards</h2>
            <p className="mb-4">
              To maintain the quality of our marketplace, all artwork must meet these standards:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>High-resolution images (minimum 1200px on the longest side)</li>
              <li>Accurate color representation</li>
              <li>Clear, well-lit photographs</li>
              <li>Multiple views for 3D artwork</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Artwork Descriptions</h2>
            <p className="mb-4">
              Provide detailed information about your artwork:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Title and medium</li>
              <li>Dimensions and weight</li>
              <li>Creation date</li>
              <li>Materials used</li>
              <li>Care instructions</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Pricing Guidelines</h2>
            <p className="mb-4">
              Set fair and competitive prices:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Consider material costs</li>
              <li>Factor in your time and expertise</li>
              <li>Research similar artwork prices</li>
              <li>Include shipping costs</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Shipping Requirements</h2>
            <p className="mb-4">
              Ensure safe delivery of artwork:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Use appropriate packaging materials</li>
              <li>Include tracking information</li>
              <li>Ship within 3-5 business days</li>
              <li>Provide insurance for valuable items</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Communication</h2>
            <p className="mb-4">
              Maintain professional communication:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Respond to inquiries within 24 hours</li>
              <li>Update buyers on shipping status</li>
              <li>Handle returns professionally</li>
              <li>Resolve issues promptly</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Prohibited Content</h2>
            <p className="mb-4">
              Do not list:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Counterfeit or copied artwork</li>
              <li>Inappropriate or offensive content</li>
              <li>Mass-produced items</li>
              <li>Items that violate copyright</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Support</h2>
            <p className="mb-4">
              Need help? Contact our artist support team:
            </p>
            <p className="mb-4">
              Email: artists@martekplace.com<br />
              Phone: (123) 456-7890
            </p>
          </section>
        </div>
      </ContentContainer>
    </>
  )
}