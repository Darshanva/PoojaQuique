"use client"

import * as React from "react"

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
}

interface AuthResult {
  ok: boolean
  error?: string
  user?: AuthUser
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

const USERS_KEY = "pujaquick_users"
const SESSION_KEY = "pujaquick_session"

interface StoredUser extends AuthUser {
  password: string
}

const DEMO_USERS: StoredUser[] = [
  { id: "demo_customer", name: "Darshan Patel", email: "customer@demo.com", phone: "9876543210", password: "demo1234", role: "devotee" },
  { id: "demo_pujari", name: "Shri Sharma Ji", email: "pujari@demo.com", phone: "9876543211", password: "demo1234", role: "pujari" },
  { id: "demo_admin", name: "Admin User", email: "admin@demo.com", phone: "9876543212", password: "demo1234", role: "admin" },
]

function readUsers(): StoredUser[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(USERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeUsers(users: StoredUser[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function ensureDemoUsers() {
  if (typeof window === "undefined") return
  const users = readUsers()
  let changed = false
  for (const demo of DEMO_USERS) {
    const idx = users.findIndex((u) => u.email === demo.email || u.id === demo.id)
    if (idx === -1) {
      users.push({ ...demo })
      changed = true
    } else {
      const current = users[idx]
      if (current.password !== demo.password || current.role !== demo.role || current.name !== demo.name) {
        users[idx] = { ...current, ...demo, password: "demo1234" }
        changed = true
      }
    }
  }
  if (changed) writeUsers(users)
}

function toPublicUser(user: StoredUser): AuthUser {
  const { password: _password, ...rest } = user
  return rest
}

function readSessionUser(): AuthUser | null {
  if (typeof window === "undefined") return null
  const id = window.localStorage.getItem(SESSION_KEY)
  if (!id) return null
  const found = readUsers().find((u) => u.id === id)
  return found ? toPublicUser(found) : null
}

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
    ensureDemoUsers()
    let cancelled = false
    ;(async () => {
      const serverUser = await fetchServerSession()
      const localUser = readSessionUser()
      const resolved = serverUser || localUser
      if (cancelled) return
      setUser(resolved)
      setStatus(resolved ? "authenticated" : "unauthenticated")
      if (serverUser && typeof window !== "undefined") {
        window.localStorage.setItem(SESSION_KEY, serverUser.id)
        // keep local cache in sync for demo/offline fallback
        const users = readUsers()
        if (!users.some((u) => u.id === serverUser.id || u.email === serverUser.email)) {
          users.push({ ...serverUser, password: "server" })
          writeUsers(users)
        }
      }
    })()
    return () => { cancelled = true }
  }, [])

  const persistLocalSession = (sessionUser: AuthUser) => {
    setUser(sessionUser)
    if (typeof window !== "undefined") window.localStorage.setItem(SESSION_KEY, sessionUser.id)
    setStatus("authenticated")
  }

  const login = React.useCallback(async (identifier: string, password: string): Promise<AuthResult> => {
    ensureDemoUsers()
    // Try real API first
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ identifier, password }) })
      const data = (await res.json()) as { success?: boolean; user?: AuthUser; error?: string }
      if (res.ok && data.success && data.user) {
        persistLocalSession(data.user)
        return { ok: true, user: data.user }
      }
      // If DB unavailable, fall through to local demo auth
      if (res.status !== 503) {
        // try local fallback anyway for demo accounts
      }
    } catch {
      // fall back to local
    }

    const users = readUsers()
    const demoMatch = DEMO_USERS.find((d) => d.email.toLowerCase() === identifier.toLowerCase() || d.phone === identifier || d.phone === identifier.replace(/\D/g, ""))
    if (demoMatch && password === "demo1234") {
      let found = users.find((u) => u.email.toLowerCase() === demoMatch.email.toLowerCase() || u.id === demoMatch.id)
      if (!found) { users.push({ ...demoMatch }); writeUsers(users); found = demoMatch }
      else if (found.password !== "demo1234" || found.role !== demoMatch.role) {
        const idx = users.findIndex((u) => u.id === found!.id)
        if (idx !== -1) { users[idx] = { ...users[idx], ...demoMatch, password: "demo1234" }; writeUsers(users); found = users[idx] }
      }
      const sessionUser = toPublicUser(found)
      persistLocalSession(sessionUser)
      return { ok: true, user: sessionUser }
    }

    const found = users.find((u) => u.email.toLowerCase() === identifier.toLowerCase() || u.phone === identifier || u.phone === identifier.replace(/\D/g, ""))
    if (!found) return { ok: false, error: "No account found for those credentials." }
    if (found.password !== password) return { ok: false, error: "Incorrect password. Please try again." }
    const sessionUser = toPublicUser(found)
    persistLocalSession(sessionUser)
    return { ok: true, user: sessionUser }
  }, [])

  const signup = React.useCallback(async (input: SignupInput): Promise<AuthResult> => {
    ensureDemoUsers()
    // Try real API first
    try {
      const res = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(input) })
      const data = (await res.json()) as { success?: boolean; user?: AuthUser; error?: string }
      if (res.ok && data.success && data.user) {
        persistLocalSession(data.user)
        return { ok: true, user: data.user }
      }
      if (res.status !== 503 && data.error) return { ok: false, error: data.error }
    } catch {
      // fallback
    }

    const users = readUsers()
    const email = input.email.trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === email)) return { ok: false, error: "An account with this email already exists." }
    const newUser: StoredUser = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: input.name.trim(),
      email,
      phone: input.phone?.trim(),
      password: input.password,
      role: input.role,
    }
    users.push(newUser)
    writeUsers(users)
    const sessionUser = toPublicUser(newUser)
    persistLocalSession(sessionUser)
    return { ok: true, user: sessionUser }
  }, [])

  const loginWithOtp = React.useCallback(async (identifier: string): Promise<AuthResult> => {
    ensureDemoUsers()
    const users = readUsers()
    const digits = identifier.replace(/\D/g, "")
    const existing = users.find((u) => u.email.toLowerCase() === identifier.toLowerCase() || u.phone === identifier || u.phone === digits)
    if (existing) {
      const sessionUser = toPublicUser(existing)
      persistLocalSession(sessionUser)
      return { ok: true, user: sessionUser }
    }
    const userToSet: AuthUser = { id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, name: identifier, email: identifier.includes("@") ? identifier : `${digits}@otp.pujaquick.local`, phone: digits || identifier, role: "devotee" }
    const stored: StoredUser = { ...userToSet, password: "otp" }
    users.push(stored)
    writeUsers(users)
    persistLocalSession(userToSet)
    return { ok: true, user: userToSet }
  }, [])

  const logout = React.useCallback(() => {
    setUser(null)
    setStatus("unauthenticated")
    if (typeof window !== "undefined") window.localStorage.removeItem(SESSION_KEY)
    void fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => null)
  }, [])

  const value = React.useMemo(() => ({ user, status, login, signup, loginWithOtp, logout }), [user, status, login, signup, loginWithOtp, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
