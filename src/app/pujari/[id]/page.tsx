import { PujariProfileClient } from "@/components/pujari/PujariProfileClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Suspense } from "react"

interface PujariProfilePageProps {
  params: Promise<{ id: string }>
}

export const metadata = {
  title: "Pujari Profile",
  description: "View verified Pujari profile, reviews, services, and book instantly.",
}

export default async function PujariProfilePage({ params }: PujariProfilePageProps) {
  const { id } = await params

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 pt-16 lg:pt-18">
        <PujariProfileClient pujariId={id} />
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
    </div>
  )
}