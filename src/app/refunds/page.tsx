import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Refund Policy | PujaQuick",
  description: "PujaQuick refund policy for cancelled bookings.",
}

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Refund Policy</h1>
          <p className="text-muted-foreground mb-8">
            Refund eligibility depends on when you cancel your booking and the ceremony type.
          </p>
          <div className="space-y-6">
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">Cancellation by Customer</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>
                  Cancel 24+ hours before ceremony: full refund to original payment method.
                </li>
                <li>
                  Cancel less than 24 hours before: 50% refund or credit for future booking.
                </li>
                <li>
                  No-show on ceremony date: no refund.
                </li>
              </ul>
            </div>
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">Cancellation by Pujari</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>
                  Pujari cancels: full refund to original payment method.
                </li>
                <li>
                  Platform arranges alternative Pujari if available.
                </li>
              </ul>
            </div>
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">Processing Time</h3>
              <p className="text-muted-foreground">
                Refunds are typically processed within 5-7 business days and may take
                additional time to reflect depending on your bank or payment provider.
              </p>
            </div>
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">How to Request</h3>
              <p className="text-muted-foreground">
                Contact support@pujaquick.com with your booking ID and cancellation reason.
                Our team will review and process your request within 24 hours.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}