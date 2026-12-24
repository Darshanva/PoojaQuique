"use client"
import Image from "next/image"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("")
  const [msg, setMsg] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setMsg(null)
    if (!email.trim()) { setError("Please enter your email address."); return }
    setLoading(true)
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json().catch(() => ({})) as { success?: boolean; message?: string; error?: string }
      if (res.ok && data.success) {
        setMsg(data.message || "If an account exists, a reset link was sent to your email.")
      } else {
        setError(data.error || "Could not process request. Please try again.")
      }
    } catch {
      setError("Could not process request. Please check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background p-4 sm:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image src="https://images.unsplash.com/photo-1567591370504-80142b28f1c1?auto=format&fit=crop&w=2000&q=80" alt="" fill sizes="100vw" className="object-cover object-center opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background/90" />
        </div>
      <div className="relative z-10 flex w-full justify-center">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4 shadow-soft">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <span className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center font-heading text-xl font-bold text-white">PQ</span>
          </Link>
          <h1 className="font-heading text-2xl font-bold">Forgot password</h1>
          <p className="text-sm text-muted-foreground mt-1">Enter the email you signed up with and we&apos;ll send you a reset link.</p>
        </div>
        <div>
          <Label htmlFor="email" className="block text-sm font-medium mb-1">Email Address</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
        </div>
        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">{error}</div>}
        {msg && <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 font-medium">{msg}</div>}
        <Button type="submit" disabled={loading} className="w-full">{loading ? "Sending..." : "Send reset link"}</Button>
        <p className="text-center text-sm text-muted-foreground">
          Remembered it? <Link href="/auth/login" className="text-primary hover:underline font-medium">Sign in</Link>
        </p>
      </form>
    </div>
    </main>
  )
}
