import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Pricing | PujaQuick",
  description: "Transparent pricing for verified Pujari ceremonies.",
}

const plans = [
  { name: "Essential Puja", price: "₹1,500", duration: "Basic rituals with verified Pujari" },
  { name: "Standard Ceremony", price: "₹5,000", duration: "Full samagri and advanced rituals" },
  { name: "Premium Wedding", price: "₹15,000", duration: "Multi-day arrangements and rituals" },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Transparent Pricing</h1>
          <p className="text-muted-foreground mb-10">
            Fixed, all-inclusive pricing with verified Pujaris. No hidden charges.
          </p>
          <div className="grid gap-6 sm:grid-cols-3">
            {plans.map((plan) => (
              <div key={plan.name} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <h2 className="font-heading text-xl font-bold mb-2">{plan.name}</h2>
                <p className="font-heading text-3xl font-bold text-primary mb-2">{plan.price}</p>
                <p className="text-sm text-muted-foreground">{plan.duration}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
