import { BookingClient } from "@/components/booking/BookingClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { MobileTabBar } from "@/components/dashboard/MobileTabBar"

export const metadata = {
  title: "Book Ceremony",
  description: "Complete your ceremony booking with PujaQuick. Select date, provide address, and make secure payment.",
}

// This route reads searchParams for the selected service/date, so it must be
// allowed to block on the server rather than being prerendered into the shell.
export const instant = false

interface BookingPageProps {
  searchParams: Promise<{
    city?: string
    service?: string
    date?: string
    pujariId?: string
    pujari?: string
  }>
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const params = await searchParams

  // Map friendly service names from Hero to service IDs
  const serviceNameToId: Record<string, string> = {
    "Ganesh Puja": "ganesh-puja",
    "Lakshmi Puja": "lakshmi-puja",
    "Satyanarayan Katha": "satyanarayan-katha",
    "Satyanarayan Puja": "satyanarayan-katha",
    "Wedding Ceremony": "wedding",
    "Housewarming (Griha Pravesh)": "griha-pravesh",
    "Griha Pravesh": "griha-pravesh",
    "Navagraha Shanti": "navagraha-shanti",
    "Navgraha Shanti": "navagraha-shanti",
    "Rudrabhishek": "rudrabhishek",
    "Mundan Ceremony": "mundan",
    "Namkaran Sanskar": "namkaran",
    "Antyeshti (Last Rites)": "antyeshti",
  }

  const initialData = {
    serviceId: params.service ? (serviceNameToId[params.service] || params.service) : undefined,
    selectedDate: params.date || undefined,
    pujariId: params.pujariId || params.pujari || undefined,
    city: params.city || undefined,
  }

  return (
    <div className="pq-temple-canvas flex flex-col min-h-dvh text-foreground">
      <Header />
      <main className="flex-1 pt-16 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-0 lg:pt-18">
        <BookingClient initialData={initialData} />
      </main>
      <Footer />
      <MobileTabBar />
    </div>
  )
}
