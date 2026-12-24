import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { limitOr429 } from "@/lib/api-guard"
import { setSessionCookie } from "@/lib/auth-session"
import { Role } from "@prisma/client"
import { sendWelcomeEmail } from "@/lib/email"

export async function GET(req: NextRequest) {
  const limited = await limitOr429(req, "auth:google:callback", 30, 600); if (limited) return limited
  const origin = req.nextUrl.origin
  const fail = (msg: string) => NextResponse.redirect(new URL(`/auth/login?error=${encodeURIComponent(msg)}`, origin))
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return fail("google_not_configured")

  const code = req.nextUrl.searchParams.get("code")
  const state = req.nextUrl.searchParams.get("state")
  const expectedState = req.cookies.get("pq_oauth_state")?.value
  const roleCookie = req.cookies.get("pq_oauth_role")?.value
  if (!code || !state || !expectedState || state !== expectedState) return fail("google_state_invalid")

  const redirectUri = `${origin}/api/auth/google/callback`
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }),
  }).catch(() => null)
  if (!tokenRes?.ok) return fail("google_token_failed")
  const tokenData = await tokenRes.json().catch(() => null) as { access_token?: string } | null
  if (!tokenData?.access_token) return fail("google_token_failed")

  const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${tokenData.access_token}` } }).catch(() => null)
  if (!infoRes?.ok) return fail("google_userinfo_failed")
  const info = await infoRes.json().catch(() => null) as { email?: string; name?: string; picture?: string; sub?: string } | null
  const email = info?.email?.toLowerCase().trim()
  if (!email) return fail("google_no_email")
  const name = info?.name || email.split("@")[0]

  let user = await prisma.user.findUnique({ where: { email } })
  const isNew = !user
  if (!user) {
    const isPujari = roleCookie === "pujari"
    user = await prisma.user.create({
      data: {
        name,
        email,
        image: info?.picture || null,
        role: isPujari ? Role.PUJARI : Role.CUSTOMER,
        emailVerifiedAt: new Date(),
        // Google-authenticated accounts have no local password
        passwordHash: null,
        ...(isPujari ? { pujariProfile: { create: { shopName: name, isVerified: false, trustScore: 0, isOnline: false, acceptingBookings: false } } } : {}),
        wallet: { create: { balance: 0, currency: "INR" } },
      },
    })
    sendWelcomeEmail(email, name).catch((e) => console.error("[auth/google] welcome email failed:", e instanceof Error ? e.message.slice(0, 250) : String(e).slice(0, 250)))
  } else if (info?.picture && !user.image) {
    await prisma.user.update({ where: { id: user.id }, data: { image: info.picture } }).catch(() => null)
  }

  const sessionUser = {
    id: user.id, name: user.name, email: user.email ?? email, phone: user.phone ?? undefined,
    role: (user.role === Role.PUJARI ? "pujari" : user.role === Role.ADMIN ? "admin" : "devotee") as "devotee" | "pujari" | "admin",
  }
  await setSessionCookie(sessionUser)
  const roleTarget = sessionUser.role === "pujari" ? "/dashboard/pujari" : sessionUser.role === "admin" ? "/dashboard/admin" : "/dashboard"
  // Return-to deep link preserved across the OAuth round trip (set by login page)
  const rawNext = req.cookies.get("pq_next")?.value || ""
  let nextPath: string | null = null
  try {
    const decoded = decodeURIComponent(rawNext)
    if (decoded.startsWith("/") && !decoded.startsWith("//") && !decoded.startsWith("/auth/")) nextPath = decoded
  } catch {}
  const target = nextPath || roleTarget
  const res = NextResponse.redirect(new URL(target, origin))
  res.cookies.set("pq_next", "", { path: "/", maxAge: 0 })
  res.cookies.set("pq_oauth_state", "", { path: "/", maxAge: 0 })
  res.cookies.set("pq_oauth_role", "", { path: "/", maxAge: 0 })
  void isNew
  return res
}
