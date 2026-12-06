import crypto from "crypto"
import { cookies } from "next/headers"

export type SessionRole = "devotee" | "pujari" | "admin"

export interface SessionUser {
  id: string
  name: string
  email: string
  phone?: string
  role: SessionRole
}

const COOKIE = "pq_session"
const SECRET = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "pujaquick-dev-secret-change-me"

function b64url(input: string | Buffer) {
  return Buffer.from(input).toString("base64url")
}
function unb64url(input: string) {
  return Buffer.from(input, "base64url").toString("utf8")
}

function sign(payloadB64: string) {
  return crypto.createHmac("sha256", SECRET).update(payloadB64).digest("base64url")
}

export function createSessionToken(user: SessionUser) {
  const payload = b64url(JSON.stringify({ ...user, iat: Date.now() }))
  return `${payload}.${sign(payload)}`
}

export function verifySessionToken(token: string | undefined | null): SessionUser | null {
  if (!token) return null
  const [payload, sig] = token.split(".")
  if (!payload || !sig) return null
  const expected = sign(payload)
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  } catch {
    return null
  }
  try {
    const data = JSON.parse(unb64url(payload)) as SessionUser
    if (!data?.id || !data?.role || !data?.name) return null
    return { id: data.id, name: data.name, email: data.email || "", phone: data.phone, role: data.role }
  } catch {
    return null
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const store = await cookies()
    return verifySessionToken(store.get(COOKIE)?.value)
  } catch {
    return null
  }
}

export async function setSessionCookie(user: SessionUser) {
  const store = await cookies()
  store.set(COOKIE, createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  })
}

export async function clearSessionCookie() {
  const store = await cookies()
  store.set(COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 })
}

export function roleDashboard(role: SessionRole) {
  if (role === "admin") return "/dashboard/admin"
  if (role === "pujari") return "/dashboard/pujari"
  return "/dashboard"
}
