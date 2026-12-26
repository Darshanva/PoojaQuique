import type { Metadata } from "next"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: "Contact Us | PujaQuick",
  description: "Contact PujaQuick for assistance with bookings, inquiries, or support.",
}

export default function ContactPage() {
  return (
    <div className="pq-temple-canvas min-h-dvh text-foreground">
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-heading text-4xl font-bold mb-6">Contact Us</h1>
          <p className="text-muted-foreground mb-6">
            Have questions about bookings, ceremonies, or anything else?
            Our team is here to help.
          </p>
          <p className="text-muted-foreground mb-6">
            You can reach us via email at support@pujaquick.com,
            or call our helpline at +91 80000 00000 (24/7).
          </p>

          <div className="mt-8">
            <h2 className="text-xl font-semibold text-foreground mb-4">Contact Form</h2>
            <form className="space-y-4">
              <div className="mb-4">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-border rounded-md focus:ring-2 focus:ring-primary text-foreground"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-3 py-2 border border-border rounded-md focus:ring-2 focus:ring-primary text-foreground"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-foreground mb-1">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  className="w-full px-3 py-2 border border-border rounded-md focus:ring-2 focus:ring-primary text-foreground resize-y"
                ></textarea>
              </div>
              <button
                type="submit"
                className="bg-primary text-primary-foreground px-6 py-2 rounded-md hover:bg-primary/90 transition-colors"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}