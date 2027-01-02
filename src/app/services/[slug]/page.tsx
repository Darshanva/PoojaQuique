import { ServiceDetailClient } from "@/components/services/ServiceDetailClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { MobileTabBar } from "@/components/dashboard/MobileTabBar"
import { Suspense } from "react"

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>
}

export const metadata = {
  title: "Service Details",
  description: "Book verified Pujaris for your ceremony",
}

export default async function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  const { slug } = await params

  return (
    <div className="pq-temple-canvas flex flex-col min-h-dvh text-foreground">
      <Header />
      <main className="flex-1 pt-16 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-0 lg:pt-18">
        <ServiceDetailClient slug={slug} />
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
      <MobileTabBar />
    </div>
  )
}