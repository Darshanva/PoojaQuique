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
      <main className="relative flex-1 overflow-hidden pt-16 lg:pt-18 flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
        {/* Sunset canvas — same visual language as the dashboards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#E8A173_0%,#F5AE7E_38%,#F7C7A6_72%,#F5D7BA_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 45% at 72% 22%, rgba(249,175,124,0.75) 0%, rgba(249,175,124,0) 65%)",
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#FFF8F0] to-transparent" />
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
