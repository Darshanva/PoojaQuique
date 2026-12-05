import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "About PujaQuick | Spiritual Ceremonies & Services",
  description: "Learn about PujaQuick's mission, team, and offerings.",
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">About PujaQuick</h1>
          <p className="text-muted-foreground mb-6">
            PujaQuick is a platform connecting families with verified Pujaris for traditional ceremonies.
            We aim to make spiritual practices accessible through verified professionals,
            transparent pricing, and seamless booking experience.
          </p>
          <p className="text-muted-foreground mb-6">
            Founded with a mission to preserve traditional ceremonies while making them
            accessible to modern families, PujaQuick connects you with verified Pujaris
            who have verified backgrounds and experience.
          </p>
          <p className="text-muted-foreground mb-6">
            Our platform ensures transparency through verified profiles,
            clear pricing, and secure payment processing.
            Whether you need help with wedding ceremonies, religious festivals,
            or personal rituals, we&apos;re here to help you find the right Pujari.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}