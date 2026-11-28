import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Affiliate Program | PujaQuick",
  description: "Join PujaQuick's affiliate program to earn commissions on bookings.",
}

export default function AffiliatePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">PujaQuick Affiliate Program</h1>
          <p className="text-muted-foreground mb-8">
            Earn commissions by referring families to book Pujaris for their ceremonies.
            Join our growing network of partners who help preserve traditions.
          </p>
          <div className="space-y-6">
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">How It Works</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Share your unique referral link with potential customers</li>
                <li>Earn a commission on every successful booking made through your link</li>
                <li>Track referrals and earnings in your affiliate dashboard</li>
              </ul>
            </div>
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">Benefits</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Earn commissions on ceremonies booked through your referrals</li>
                <li>Access promotional materials and tracking tools</li>
                <li>Flexible earning potential based on referrals</li>
              </ul>
            </div>
          </div>
          <p className="text-muted-foreground">
            Interested in joining? Email us at affiliate@pujaquick.com to get started.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}