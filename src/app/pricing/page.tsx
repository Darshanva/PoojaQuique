import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Button } from "@/components/ui/button"
import { Check, Sparkles } from "lucide-react"

export const metadata: Metadata = {
  title: "Pricing | PujaQuick",
  description: "Transparent pricing for verified Pujari ceremonies. No hidden charges.",
}

const ceremonyPlans = [
  {
    name: "Essential Puja",
    price: "₹1,500",
    range: "₹1,500 – ₹3,000",
    description: "Basic rituals with a verified Pujari. Ideal for daily or simple home pujas.",
    features: ["Verified Pujari", "Up to 1.5 hours", "Basic guidance", "Digital invoice"],
  },
  {
    name: "Standard Ceremony",
    price: "₹5,000",
    range: "₹3,500 – ₹8,000",
    description: "Full samagri coordination and advanced rituals for most home ceremonies.",
    features: [
      "Verified Pujari",
      "2–3 hours",
      "Samagri guidance",
      "Muhurtha suggestion",
      "Digital invoice",
    ],
    popular: true,
  },
  {
    name: "Premium Wedding",
    price: "₹15,000",
    range: "₹12,000+",
    description: "Multi-day arrangements for weddings, engagements, and large gatherings.",
    features: [
      "Senior verified Pujari",
      "4+ hours / multi-day",
      "Full ritual planning",
      "Priority support",
      "Digital invoice",
    ],
  },
]

const pujariPlans = [
  {
    name: "Basic",
    price: "Free",
    commission: "20% commission",
    features: ["Standard listing", "Accept bookings", "Basic profile"],
  },
  {
    name: "Silver",
    price: "₹799/mo",
    commission: "15% commission",
    features: ["Priority in search", "Verified badge", "Profile boost", "Analytics"],
  },
  {
    name: "Gold",
    price: "₹1,999/mo",
    commission: "12% commission",
    features: [
      "Featured listing",
      "Social promo support",
      "Lowest commission",
      "Priority support",
      "Advanced analytics",
    ],
  },
]

export default function PricingPage() {
  return (
    <div className="pq-temple-canvas min-h-dvh text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h1 className="font-heading text-4xl font-bold mb-3">Transparent Pricing</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Fixed, all-inclusive pricing with verified Pujaris. No hidden charges.
              Final price depends on ceremony, duration, and location.
            </p>
          </div>

          {/* Ceremony pricing */}
          <h2 className="font-heading text-2xl font-bold mb-6">Ceremony Packages</h2>
          <div className="grid gap-6 sm:grid-cols-3 mb-16">
            {ceremonyPlans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl border bg-card p-4 sm:p-6 shadow-soft flex flex-col ${
                  plan.popular ? "border-primary ring-2 ring-primary/20" : "border-border"
                }`}
              >
                {plan.popular && (
                  <span className="inline-flex w-fit text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full mb-3">
                    Most booked
                  </span>
                )}
                <h3 className="font-heading text-xl font-bold mb-1">{plan.name}</h3>
                <p className="font-heading text-3xl font-bold text-primary mb-1">{plan.price}</p>
                <p className="text-xs text-muted-foreground mb-3">Typical range: {plan.range}</p>
                <p className="text-sm text-muted-foreground mb-4 flex-1">{plan.description}</p>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="size-4 text-success shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild className="w-full">
                  <Link href="/booking">Book now</Link>
                </Button>
              </div>
            ))}
          </div>

          {/* Pujari SaaS plans */}
          <h2 className="font-heading text-2xl font-bold mb-2">For Pujaris</h2>
          <p className="text-muted-foreground mb-6">
            Grow your practice with priority listing and lower commission.
          </p>
          <div className="grid gap-6 sm:grid-cols-3 mb-12">
            {pujariPlans.map((plan) => (
              <div
                key={plan.name}
                className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-soft"
              >
                <h3 className="font-heading text-lg font-bold mb-1">{plan.name}</h3>
                <p className="font-heading text-2xl font-bold text-foreground mb-1">{plan.price}</p>
                <p className="text-sm text-primary font-medium mb-4">{plan.commission}</p>
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Sparkles className="size-3.5 text-secondary shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-muted/40 p-4 sm:p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Festival (Diwali, Navratri, Ganesh Chaturthi) and emergency Blitz bookings may include
              a small surcharge. You always see the final amount before payment.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
