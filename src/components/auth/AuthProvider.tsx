"use client"

import * as React from "react"
import { useBookingsStore } from "@/lib/bookings-store"
import { useWalletStore } from "@/lib/wallet-store"
import { useWishlistStore } from "@/lib/wishlist-store"
import { useNotificationsStore } from "@/lib/notifications-store"
import { useSupportStore } from "@/lib/support-store"
import { useChatStore } from "@/lib/chat-store"

export type UserRole = "devotee" | "pujari" | "admin"

export interface AuthUser {
  id: string
  name: string
  email: string
  phone?: string
  role: UserRole
}

export interface SignupInput {
  name: string
  email: string
  password: string
  phone?: string
  role: UserRole
  city?: string
  languages?: string[]
  experienceYrs?: number
  specialities?: string[]
  documents?: string[]
}

interface AuthResult {
  ok: boolean
  error?: string
  user?: AuthUser
  needsVerification?: boolean
  email?: { welcomeSent: boolean; verificationSent: boolean }
}

interface AuthContextValue {
  user: AuthUser | null
  status: "loading" | "authenticated" | "unauthenticated"
  login: (identifier: string, password: string) => Promise<AuthResult>
  signup: (input: SignupInput) => Promise<AuthResult>
  loginWithOtp: (identifier: string) => Promise<AuthResult>
  logout: () => void
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

async function fetchServerSession(): Promise<AuthUser | null> {
  try {
    const res = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
    if (!res.ok) return null
    const data = (await res.json()) as { success?: boolean; user?: AuthUser }
    return data?.success && data.user ? data.user : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [status, setStatus] = React.useState<"loading" | "authenticated" | "unauthenticated">("loading")

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      const serverUser = await fetchServerSession()
      if (cancelled) return
      setUser(serverUser)
      setStatus(serverUser ? "authenticated" : "unauthenticated")
    })()
    return () => { cancelled = true }
  }, [])

  const login = React.useCallback(async (identifier: string, password: string): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ identifier, password }) })
      const data = (await res.json()) as { success?: boolean; user?: AuthUser; error?: string; needsVerification?: boolean }
      if (res.ok && data.success && data.user) {
        setUser(data.user)
        setStatus("authenticated")
        return { ok: true, user: data.user }
      }
      return { ok: false, error: typeof data.error === "string" ? data.error : "Login failed.", needsVerification: Boolean(data.needsVerification) }
    } catch {
      return { ok: false, error: "Login failed. Please try again." }
    }
  }, [])

  const signup = React.useCallback(async (input: SignupInput): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(input) })
      const data = (await res.json()) as { success?: boolean; user?: AuthUser; error?: string; email?: { welcomeSent: boolean; verificationSent: boolean } }
      if (res.ok && data.success && data.user) {
        setUser(data.user)
        setStatus("authenticated")
        return { ok: true, user: data.user, email: data.email }
      }
      return { ok: false, error: typeof data.error === "string" ? data.error : "Signup failed." }
    } catch {
      return { ok: false, error: "Signup failed. Please try again." }
    }
  }, [])

  const loginWithOtp = React.useCallback(async (_identifier: string): Promise<AuthResult> => {
    return { ok: false, error: "OTP login is not enabled. Please sign in with email and password." }
  }, [])

  const logout = React.useCallback(() => {
    // Clear all per-user client state so the next account never sees prior data
    try {
      useBookingsStore.setState({ bookings: [], hydrated: false })
      useWalletStore.setState({ balance: 0, transactions: [], hydrated: false })
      useWishlistStore.setState({ items: [], hydrated: false })
      useNotificationsStore.setState({ items: [], hydrated: false })
      useSupportStore.setState({ tickets: [], hydrated: false })
      useChatStore.setState({ conversations: [], messages: [] })
    } catch { /* stores may not be initialized yet */ }
    setUser(null)
    setStatus("unauthenticated")
    void fetch("/api/auth/logout", { method: "POST", credentials: "include" })
      .catch(() => null)
      .finally(() => {
        // Full navigation guarantees the dashboard gate unmounts cleanly
        // (no blank-screen race between gate redirect and router push).
        if (typeof window !== "undefined") window.location.assign("/auth/login")
      })
  }, [])

  const value = React.useMemo(() => ({ user, status, login, signup, loginWithOtp, logout }), [user, status, login, signup, loginWithOtp, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
