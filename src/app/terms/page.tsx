import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { ContentContainer } from '@/components/layout/ContentContainer'

export default function TermsPage() {
  return (
    <>
      <Breadcrumb items={[
        { label: 'Terms of Service' }
      ]} />
      
      <ContentContainer>
        <div className="prose max-w-none">
          <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
          
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p className="mb-4">
              By accessing and using Martekplace, you agree to be bound by these Terms of Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. User Accounts</h2>
            <p className="mb-4">
              To use certain features of our platform, you must:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Be at least 18 years old</li>
              <li>Provide accurate account information</li>
              <li>Maintain the security of your account</li>
              <li>Not share your account credentials</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Artist Guidelines</h2>
            <p className="mb-4">
              Artists must:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Provide accurate artwork information</li>
              <li>Maintain high-quality standards</li>
              <li>Ship items promptly</li>
              <li>Respond to customer inquiries</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Buyer Guidelines</h2>
            <p className="mb-4">
              Buyers must:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Make payments promptly</li>
              <li>Provide accurate shipping information</li>
              <li>Communicate respectfully with artists</li>
              <li>Follow our review guidelines</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Intellectual Property</h2>
            <p className="mb-4">
              Artists retain all rights to their artwork. Buyers receive a license to use purchased artwork as specified.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Dispute Resolution</h2>
            <p className="mb-4">
              We provide a dispute resolution process for handling issues between artists and buyers.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Contact Us</h2>
            <p className="mb-4">
              For questions about these Terms, contact us at:
            </p>
            <p className="mb-4">
              Email: terms@martekplace.com<br />
              Address: 123 Art Street, Creative City, 12345
            </p>
          </section>
        </div>
      </ContentContainer>
    </>
  )
}