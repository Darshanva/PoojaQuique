import { LoginClient } from "@/components/auth/LoginClient"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Suspense } from "react"

export const metadata = {
  title: "Sign In",
  description: "Sign in to your PujaQuick account to book ceremonies, track bookings, and manage your profile.",
}

export default function LoginPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 pt-16 lg:pt-18 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <LoginClient />
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
    </div>
  )
}