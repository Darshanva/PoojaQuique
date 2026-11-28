import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Blog | PujaQuick",
  description: "Guides and stories from the PujaQuick platform.",
}

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Blog</h1>
          <p className="text-muted-foreground mb-6">
            Guides, rituals, and stories from the PujaQuick community.
          </p>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft text-foreground/90 leading-relaxed">
            <p>
              New articles are being published regularly — covering muhurtha, pujari selection,
              wedding rituals, and festival preparations.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
