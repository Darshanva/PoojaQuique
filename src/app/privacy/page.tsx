import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Privacy Policy | PujaQuick",
  description: "Privacy Policy for the PujaQuick platform.",
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Privacy Policy</h1>
          <p className="text-muted-foreground mb-6">
            We respect your privacy and handle your personal data with care.
          </p>
          <div className="space-y-4 text-foreground/90 leading-relaxed">
            <p>
              We collect only the information needed to manage bookings, Pujari verification, and
              payments.
            </p>
            <p>
              We never sell your personal data. Usage data is used to improve the matching experience.
            </p>
            <p>
              You may request access or deletion of your data at any time by writing to
              support@pujaquick.com.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
