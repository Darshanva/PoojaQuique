import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Terms of Service | PujaQuick",
  description: "Terms of Service for the PujaQuick platform.",
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Terms of Service</h1>
          <p className="text-muted-foreground mb-6">
            These terms govern your use of the PujaQuick platform. By using the service you agree to the
            guidelines below.
          </p>
          <div className="space-y-4 text-foreground/90 leading-relaxed">
            <p>
              PujaQuick connects families with verified Pujaris for traditional ceremonies. Bookings made
              through the platform are subject to availability and the Pujari&apos;s confirmation.
            </p>
            <p>
              Payments are processed securely. Refund eligibility is determined by the booking status and
              applicable cancellation policy.
            </p>
            <p>
              The platform is provided for lawful spiritual and cultural ceremonies. Prohibited uses will
              result in account suspension.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
