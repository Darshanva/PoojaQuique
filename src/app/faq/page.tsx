import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Frequently Asked Questions | PujaQuick",
  description: "Answers to frequently asked questions about PujaQuick services.",
}

const faqs = [
  {
    q: "What is PujaQuick?",
    a: "PujaQuick is a platform that connects families with verified Pujaris for traditional Hindu ceremonies and rituals, bookable online with transparent pricing.",
  },
  {
    q: "How do I know the Pujaris are genuine?",
    a: "Every Pujari undergoes identity verification, qualification checks, and is rated by real customers. Profiles show trust scores and reviews before you book.",
  },
  {
    q: "What is Blitz mode?",
    a: "Blitz mode lets you book a verified Pujari within 3 hours for urgent ceremonies, subject to availability in your area.",
  },
  {
    q: "How does payment work?",
    a: "Payments are processed securely through Razorpay. You can pay via UPI, cards, net banking, or wallets. Funds are held until the ceremony is confirmed.",
  },
  {
    q: "Can I get a refund?",
    a: "Refunds are available based on the timing of cancellation. See our Refund Policy page for the full breakdown.",
  },
  {
    q: "Which cities do you serve?",
    a: "We are expanding rapidly across major Indian cities. Enter your location during search to see available Pujaris near you.",
  },
]

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Frequently Asked Questions</h1>
          <p className="text-muted-foreground mb-8">
            Everything you need to know about booking ceremonies with PujaQuick.
          </p>
          <div className="space-y-6">
            {faqs.map((faq) => (
              <div key={faq.q} className="border border-border rounded-lg p-5">
                <h3 className="text-lg font-semibold text-foreground mb-2">{faq.q}</h3>
                <p className="text-muted-foreground leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}