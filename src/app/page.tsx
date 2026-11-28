import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Hero } from "@/components/landing/Hero"
import { Services } from "@/components/landing/Services"
import { HowItWorks } from "@/components/landing/HowItWorks"
import { TrustBadges } from "@/components/landing/TrustBadges"
import { Testimonials } from "@/components/landing/Testimonials"
import { AppDownload } from "@/components/landing/AppDownload"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 pt-16 lg:pt-18">
        <Hero />
        <Services />
        <HowItWorks />
        <TrustBadges />
        <Testimonials />
        <AppDownload />
      </main>
      <Footer />
    </div>
  )
}