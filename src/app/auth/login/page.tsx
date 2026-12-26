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
    <div className="flex flex-col min-h-dvh bg-background text-foreground">
      <Header />
      <main className="relative flex-1 overflow-hidden pt-16 lg:pt-18 flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
        {/* Sunset canvas — same visual language as the dashboards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 auth-canvas"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 auth-glow" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 auth-canvas-fade" />
        <div className="relative z-10 flex w-full justify-center">
          <LoginClient />
        </div>
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
    </div>
  )
}
