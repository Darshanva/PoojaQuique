import { ServiceDetailClient } from "@/components/services/ServiceDetailClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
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
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 pt-16 lg:pt-18">
        <ServiceDetailClient slug={slug} />
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
    </div>
  )
}