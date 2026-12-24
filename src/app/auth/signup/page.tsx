import Image from "next/image"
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
    <div className="flex flex-col min-h-dvh bg-background text-foreground">
      <Header />
      <main className="relative flex-1 overflow-hidden pt-16 lg:pt-18 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image src="https://images.unsplash.com/photo-1567591370504-80142b28f1c1?auto=format&fit=crop&w=2000&q=80" alt="" fill sizes="100vw" className="object-cover object-center opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background/90" />
        </div>
        <div className="relative z-10 flex w-full justify-center">
        <SignupClient />
      </div>
      </main>
      <Suspense fallback={<div className="h-80" />}>
        <Footer />
      </Suspense>
    </div>
  )
}