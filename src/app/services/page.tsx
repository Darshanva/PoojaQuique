import { ServicesClient } from "@/components/services/ServicesClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Suspense } from "react"

export const metadata = {
  title: "Spiritual Services & Ceremonies",
  description: "Explore all PujaQuick services - Ganesh Puja, Wedding Ceremonies, Griha Pravesh, Navagraha Shanti, and more. Transparent pricing, verified Pujaris.",
}

export default function ServicesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 pt-16 lg:pt-18">
        <ServicesClient />
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
    </div>
  )
}