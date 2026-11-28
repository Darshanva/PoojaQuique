import { BookingClient } from "@/components/booking/BookingClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata = {
  title: "Book Ceremony",
  description: "Complete your ceremony booking with PujaQuick. Select date, provide address, and make secure payment.",
}

export default function BookingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 pt-16 lg:pt-18">
        <BookingClient />
      </main>
      <Footer />
    </div>
  )
}