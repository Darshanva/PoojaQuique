"use client"
import Image from "next/image"

import * as React from "react"
import { Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

function ResetPasswordInner() {
  const params = useSearchParams()
  const router = useRouter()
  const token = params.get("token") || ""
  const [password, setPassword] = React.useState("")
  const [msg, setMsg] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    try {
      const res = await fetch("/api/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) })
      const data = await res.json() as { success?: boolean; message?: string; error?: string }
      if (res.ok && data.success) {
        setMsg(data.message || "Password updated.")
        setTimeout(() => router.push("/auth/login"), 1200)
      } else {
        setMsg(data.error || "Could not reset password.")
      }
    } catch {
      setMsg("Could not reset password.")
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
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <h1 className="font-heading text-2xl font-bold">Reset password</h1>
        <p className="text-sm text-muted-foreground">Enter a new password for your account.</p>
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" required minLength={6} />
        <Button type="submit" disabled={loading || !token} className="w-full">{loading ? "Updating..." : "Update password"}</Button>
        {!token && <p className="text-sm text-danger">Missing reset token.</p>}
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
      </form>
    </div>
    </main>
  )
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="min-h-dvh bg-background" />}><ResetPasswordInner /></Suspense>
}
