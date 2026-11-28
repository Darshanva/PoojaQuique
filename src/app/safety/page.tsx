import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Safety Guidelines | PujaQuick",
  description: "Safety guidelines for booking and attending ceremonies through PujaQuick.",
}

const guidelines = [
  {
    title: "Verified Pujaris Only",
    body: "Every Pujari on PujaQuick passes identity verification and background checks. Look for the verified badge on profiles before booking.",
  },
  {
    title: "Secure Payments",
    body: "Never pay outside the PujaQuick platform. All in-app payments are protected by Razorpay and are eligible for dispute resolution.",
  },
  {
    title: "In-App Communication",
    body: "Keep all communication with your Pujari through the in-app chat. This keeps a record and protects both parties.",
  },
  {
    title: "Share Accurate Details",
    body: "Provide correct address, timing, and ceremony details so the Pujari can prepare properly and arrive safely.",
  },
  {
    title: "Report Concerns",
    body: "If you experience any issue with a booking, report it immediately via the app or email support@pujaquick.com. Our team responds 24/7.",
  },
]

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Safety Guidelines</h1>
          <p className="text-muted-foreground mb-8">
            Your safety is our priority. Follow these guidelines to ensure a smooth and secure experience.
          </p>
          <div className="space-y-6">
            {guidelines.map((g) => (
              <div key={g.title} className="border border-border rounded-lg p-5">
                <h3 className="text-lg font-semibold text-foreground mb-2">{g.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{g.body}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}