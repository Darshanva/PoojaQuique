import { SearchClient } from "@/components/search/SearchClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { MobileTabBar } from "@/components/dashboard/MobileTabBar"

export const metadata = {
  title: "Find Pujaris",
  description: "Search and book verified Pujaris near you. Filter by language, sect, price, rating, and availability.",
}

export default function SearchPage() {
  return (
    <div className="pq-temple-canvas flex flex-col min-h-dvh text-foreground">
      <Header />
      <main className="flex-1 pt-16 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-0 lg:pt-18">
        <SearchClient />
      </main>
      <Footer />
      {/* Persistent in-app mobile navigation (guests: renders nothing). */}
      <MobileTabBar />
    </div>
  )
}