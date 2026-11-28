import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Cookie Policy | PujaQuick",
  description: "Cookie Policy for the PujaQuick platform.",
}

export default function CookiePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Cookie Policy</h1>
          <p className="text-muted-foreground mb-8">
            PujaQuick uses cookies and similar technologies to improve your experience,
            analyze traffic, and personalize content.
          </p>
          <div className="space-y-6">
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">What are cookies?</h3>
              <p className="text-muted-foreground leading-relaxed">
                Cookies are small text files stored on your device when you visit our website.
                They help us remember your preferences and provide a better experience.
              </p>
            </div>
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">Types of cookies we use</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>
                  <strong>Essential cookies:</strong> Required for site functionality,
                  including authentication and booking sessions.
                </li>
                <li>
                  <strong>Analytics cookies:</strong> Help us understand how visitors use our site
                  to improve performance.
                </li>
                <li>
                  <strong>Preference cookies:</strong> Remember your language, location,
                  and other preferences.
                </li>
              </ul>
            </div>
            <div className="border border-border rounded-lg p-5">
              <h3 className="text-lg font-semibold text-foreground mb-2">Managing cookies</h3>
              <p className="text-muted-foreground leading-relaxed">
                You can manage or disable cookies through your browser settings.
                Disabling certain cookies may affect site functionality.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}