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
  const sid = crypto.randomUUID()
  const payload = b64url(JSON.stringify({ ...user, sid, iat: Date.now() }))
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
    const data = JSON.parse(unb64url(payload)) as SessionUser & { sid?: string }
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
    maxAge: 60 * 60 * 24 * 30,
  })
  if (isRedisConfigured()) {
    const sid = getSessionIdFromToken(token)
    if (sid) await redisSet(`session:${sid}`, JSON.stringify(user), 60 * 60 * 24 * 30)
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
}

export function roleDashboard(role: SessionRole) {
  if (role === "admin") return "/dashboard/admin"
  if (role === "pujari") return "/dashboard/pujari"
  return "/dashboard"
}
