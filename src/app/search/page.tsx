import { SearchClient } from "@/components/search/SearchClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata = {
  title: "Find Pujaris",
  description: "Search and book verified Pujaris near you. Filter by language, sect, price, rating, and availability.",
}

export default function SearchPage() {
  return (
    <div className="pq-temple-canvas flex flex-col min-h-dvh text-foreground">
      <Header />
      <main className="flex-1 pt-16 lg:pt-18">
        <SearchClient />
      </main>
      <Footer />
    </div>
  )
}