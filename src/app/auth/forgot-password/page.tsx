"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthShell } from "@/components/auth/AuthShell"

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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#E8A173_0%,#F5AE7E_38%,#F7C7A6_72%,#F5D7BA_100%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#FFF8F0] to-transparent" />
      <div className="relative z-10 flex w-full justify-center">
        <AuthShell title="Forgot password" subtitle="Enter the email you signed up with and we'll send you a reset link.">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="email" className="block text-sm font-medium mb-1">Email Address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            {error && <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{error}</div>}
            {msg && <div className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success">{msg}</div>}
            <Button type="submit" disabled={loading} className="w-full">{loading ? "Sending..." : "Send reset link"}</Button>
            <p className="text-center text-sm text-muted-foreground">
              Remembered it? <Link href="/auth/login" className="text-primary hover:underline font-medium">Sign in</Link>
            </p>
          </form>
        </AuthShell>
      </div>
    </main>
  )
}
