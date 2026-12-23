import { NextRequest, NextResponse } from "next/server"
import { rateLimit } from "@/lib/redis"

export function getClientIp(req: NextRequest) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown"
}

export async function limitOr429(req: NextRequest, bucket: string, limit: number, windowSeconds: number) {
  const ip = getClientIp(req)
  const rl = await rateLimit(`${bucket}:${ip}`, limit, windowSeconds)
  if (!rl.ok) {
    return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429, headers: { "Retry-After": String(windowSeconds) } })
  }
  return null
}

export function assertSameOrigin(req: NextRequest) {
  // For mutating browser requests, require same-origin when Origin is present.
  const origin = req.headers.get("origin")
  if (!origin) return null // non-browser/server-to-server (webhooks) — handled separately
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host")
  const proto = req.headers.get("x-forwarded-proto") || "https"
  const expected = host ? `${proto}://${host}` : ""
  const allowed = [expected, process.env.NEXT_PUBLIC_SITE_URL, "https://pujaquick.vercel.app", "http://localhost:3000"].filter(Boolean)
  if (allowed.some((a) => origin === a)) return null
  // also allow vercel preview same-host
  try {
    const o = new URL(origin); const h = host || ""; if (o.host === h) return null
  } catch {}
  return NextResponse.json({ success: false, error: "Invalid origin" }, { status: 403 })
}
