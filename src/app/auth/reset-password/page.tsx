"use client"

import * as React from "react"
import { Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthShell } from "@/components/auth/AuthShell"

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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#E8A173_0%,#F5AE7E_38%,#F7C7A6_72%,#F5D7BA_100%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#FFF8F0] to-transparent" />
      <div className="relative z-10 flex w-full justify-center">
        <AuthShell title="Reset password" subtitle="Enter a new password for your account.">
          <form onSubmit={submit} className="space-y-4">
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" required minLength={6} />
            <Button type="submit" disabled={loading || !token} className="w-full">{loading ? "Updating..." : "Update password"}</Button>
            {!token && <p className="text-sm text-danger">Missing reset token.</p>}
            {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
          </form>
        </AuthShell>
      </div>
    </main>
  )
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="min-h-dvh bg-background" />}><ResetPasswordInner /></Suspense>
}
