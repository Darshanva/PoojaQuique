import crypto from "crypto"
import { cookies } from "next/headers"
import { redisGet, redisSet, redisDel, isRedisConfigured } from "@/lib/redis"

export type SessionRole = "devotee" | "pujari" | "admin"

export interface SessionUser {
  id: string
  name: string
  email: string
  phone?: string
  role: SessionRole
}

const COOKIE = "pq_session"
const SECRET = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

function getSecret(): string {
  if (!SECRET) throw new Error("AUTH_SECRET is not configured")
  return SECRET
}

function b64url(input: string | Buffer) {
  return Buffer.from(input).toString("base64url")
}
function unb64url(input: string) {
  return Buffer.from(input, "base64url").toString("utf8")
}

function sign(payloadB64: string) {
  return crypto.createHmac("sha256", getSecret()).update(payloadB64).digest("base64url")
}

export function createSessionToken(user: SessionUser) {
  const sid = crypto.randomUUID()
  const payload = b64url(JSON.stringify({ ...user, sid, iat: Date.now(), exp: Date.now() + SESSION_TTL_MS }))
  return `${payload}.${sign(payload)}`
}

export function verifySessionToken(token: string | undefined | null): SessionUser | null {
  if (!token) return null
  if (!SECRET) return null
  const [payload, sig] = token.split(".")
  if (!payload || !sig) return null
  const expected = sign(payload)
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  } catch {
    return null
  }
  try {
    const data = JSON.parse(unb64url(payload)) as SessionUser & { sid?: string; exp?: number }
    if (typeof data.exp !== "number" || data.exp <= Date.now()) return null
    if (!data?.id || !data?.role || !data?.name) return null
    return { id: data.id, name: data.name, email: data.email || "", phone: data.phone, role: data.role }
  } catch {
    return null
  }
}

export function getSessionIdFromToken(token: string | undefined | null): string | null {
  if (!token) return null
  const [payload] = token.split(".")
  if (!payload) return null
  try { const data = JSON.parse(unb64url(payload)) as { sid?: string }; return data.sid || null } catch { return null }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const store = await cookies()
    const token = store.get(COOKIE)?.value
    const user = verifySessionToken(token)
    if (!user) return null
    if (isRedisConfigured()) {
      const sid = getSessionIdFromToken(token)
      if (sid) {
        const exists = await redisGet(`session:${sid}`)
        if (!exists) return null
      }
    }
    return user
  } catch {
    return null
  }
}

export async function setSessionCookie(user: SessionUser) {
  const store = await cookies()
  const token = createSessionToken(user)
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  })
  // Non-sensitive role hint (UI only — authorization always re-verifies the
  // signed session server-side). Lets the mobile tab bar render instantly
  // on public pages without waiting for AuthProvider's /api/auth/me.
  store.set("pq_role", user.role, {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  })
  if (isRedisConfigured()) {
    const sid = getSessionIdFromToken(token)
    if (sid) await redisSet(`session:${sid}`, JSON.stringify(user), SESSION_TTL_MS / 1000)
  }
}

export async function clearSessionCookie() {
  const store = await cookies()
  const token = store.get(COOKIE)?.value
  if (isRedisConfigured()) {
    const sid = getSessionIdFromToken(token)
    if (sid) await redisDel(`session:${sid}`)
  }
  store.set(COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 })
  store.set("pq_role", "", { httpOnly: false, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 })
}

export function roleDashboard(role: SessionRole) {
  if (role === "admin") return "/dashboard/admin"
  if (role === "pujari") return "/dashboard/pujari"
  return "/dashboard"
}
