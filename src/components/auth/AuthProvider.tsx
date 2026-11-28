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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(() =>
    typeof window === "undefined" ? null : readSessionUser()
  )
  const [status, setStatus] = React.useState<"loading" | "authenticated" | "unauthenticated">(() =>
    typeof window === "undefined"
      ? "loading"
      : readSessionUser()
        ? "authenticated"
        : "unauthenticated"
  )

  const login = React.useCallback(async (identifier: string, password: string): Promise<AuthResult> => {
    const users = readUsers()
    const found = users.find(
      (u) => u.email.toLowerCase() === identifier.toLowerCase() || u.phone === identifier
    )
    if (!found) {
      return { ok: false, error: "No account found for those credentials." }
    }
    if (found.password !== password) {
      return { ok: false, error: "Incorrect password. Please try again." }
    }
    const sessionUser = toPublicUser(found)
    setUser(sessionUser)
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SESSION_KEY, sessionUser.id)
    }
    setStatus("authenticated")
    return { ok: true, user: sessionUser }
  }, [])

  const signup = React.useCallback(async (input: SignupInput): Promise<AuthResult> => {
    const users = readUsers()
    const email = input.email.trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, error: "An account with this email already exists." }
    }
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
    setUser(sessionUser)
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SESSION_KEY, sessionUser.id)
    }
    setStatus("authenticated")
    return { ok: true, user: sessionUser }
  }, [])

  const loginWithOtp = React.useCallback(async (identifier: string): Promise<AuthResult> => {
    const users = readUsers()
    const existing = users.find((u) => u.email.toLowerCase() === identifier.toLowerCase() || u.phone === identifier)
    const userToSet: AuthUser =
      existing && existing.password
        ? toPublicUser(existing)
        : {
            id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            name: identifier,
            email: identifier,
            phone: identifier,
            role: "devotee",
          }
    setUser(userToSet)
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SESSION_KEY, userToSet.id)
    }
    setStatus("authenticated")
    return { ok: true, user: userToSet }
  }, [])

  const logout = React.useCallback(() => {
    setUser(null)
    setStatus("unauthenticated")
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SESSION_KEY)
    }
  }, [])

  const value = React.useMemo(
    () => ({ user, status, login, signup, loginWithOtp, logout }),
    [user, status, login, signup, loginWithOtp, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return ctx
}
