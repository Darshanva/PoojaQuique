import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Press | PujaQuick",
  description: "Press releases and media information about PujaQuick.",
}

export default function PressPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Press & Media</h1>
          <p className="text-muted-foreground mb-8">
            For media inquiries, press releases, and partnership opportunities,
            contact our media team.
          </p>
          <div className="space-y-6">
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">Press Contact</h3>
              <p className="text-muted-foreground mb-2">
                Email: press@pujaquick.com
              </p>
              <p className="text-muted-foreground">
                Media kit, brand assets, and press releases are available upon request.
              </p>
            </div>
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">About PujaQuick</h3>
              <p className="text-muted-foreground">
                PujaQuick is India&apos;s leading platform for booking verified Pujaris for
                traditional ceremonies. Founded to make spiritual practices accessible,
                transparent, and convenient for modern families.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}