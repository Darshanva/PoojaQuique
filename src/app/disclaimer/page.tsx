import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Disclaimer | PujaQuick",
  description: "Disclaimer for the PujaQuick platform.",
}

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Disclaimer</h1>
          <p className="text-muted-foreground mb-8">
            The information provided on this platform is for general informational purposes only.
            PujaQuick makes no representations or warranties of any kind regarding the
            accuracy, completeness, or suitability of any information.
          </p>
          <p className="text-muted-foreground mb-6">
            While we strive to keep information accurate and up-to-date, PujaQuick
            makes no representations or warranties of any kind, express or implied,
            regarding the operations of this platform, its content, or its availability.
          </p>
          <p className="text-muted-foreground mb-6">
            PujaQuick and all content provided are for general informational purposes
            only and do not constitute legal, financial, or professional advice.
            Consult with qualified professionals for advice specific to your needs.
          </p>
          <p className="text-muted-foreground mb-6">
            PujaQuick disclaims all liability for any direct, indirect, incidental,
            incidental, or consequential damages arising from the use of this platform,
            including but not limited to loss of data, revenue, profits, or business.
          </p>
          <p className="text-muted-foreground">
            By using this platform, you agree to these terms. PujaQuick reserves the
            right to modify these terms at any time without prior notice.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}