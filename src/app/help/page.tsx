import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Help Center | PujaQuick",
  description: "Find help and answers to common questions about PujaQuick.",
}

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Help Center</h1>
          <p className="text-muted-foreground mb-6">
            Browse our help articles to find answers to common questions about
            booking, payments, and Pujari services.
          </p>

          <div className="space-y-6 mt-8">
            <div className="border border-border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foreground mb-2">How do I book a ceremony?</h3>
              <p className="text-muted-foreground">
                Select your ceremony type, choose a date and time, pick a verified Pujari,
                and confirm your booking with payment.
              </p>
            </div>
            <div className="border border-border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foreground mb-2">How are Pujaris verified?</h3>
              <p className="text-muted-foreground">
                All Pujaris on our platform undergo background verification,
                qualification checks, and user rating reviews before they are listed.
              </p>
            </div>
            <div className="border border-border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foreground mb-2">Can I reschedule or cancel?</h3>
              <p className="text-muted-foreground">
                Yes. You can reschedule up to 24 hours before your scheduled time.
                Cancellation terms depend on your booking type and timing.
              </p>
            </div>
            <div className="border border-border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-foreground mb-2">What payment methods are accepted?</h3>
              <p className="text-muted-foreground">
                We accept Razorpay-powered payments including UPI, credit/debit cards,
                net banking, and wallets.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}