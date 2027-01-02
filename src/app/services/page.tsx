import { ServicesClient } from "@/components/services/ServicesClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { MobileTabBar } from "@/components/dashboard/MobileTabBar"
import { Suspense } from "react"

export const metadata = {
  title: "Spiritual Services & Ceremonies",
  description: "Explore all PujaQuick services - Ganesh Puja, Wedding Ceremonies, Griha Pravesh, Navagraha Shanti, and more. Transparent pricing, verified Pujaris.",
}

export default function ServicesPage() {
  return (
    <div className="pq-temple-canvas flex flex-col min-h-dvh text-foreground">
      <Header />
      <main className="flex-1 pt-16 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-0 lg:pt-18">
        <ServicesClient />
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
      <MobileTabBar />
    </div>
  )
}