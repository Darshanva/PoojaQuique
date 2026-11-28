import { SignupClient } from "@/components/auth/SignupClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Suspense } from "react"

export const metadata = {
  title: "Sign Up",
  description: "Create your PujaQuick account to book ceremonies instantly, track bookings, and manage your spiritual journey.",
}

export default function SignupPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 pt-16 lg:pt-18 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <SignupClient />
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
    </div>
  )
}