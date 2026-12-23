import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { limitOr429 } from "@/lib/api-guard"

export async function GET(req: NextRequest) {
  const limited = await limitOr429(req, "auth:google:start", 30, 600); if (limited) return limited
  const clientId = process.env.GOOGLE_CLIENT_ID
  if (!clientId) {
    return NextResponse.redirect(new URL("/auth/login?error=google_not_configured", req.nextUrl.origin))
  }
  const roleParam = req.nextUrl.searchParams.get("role")
  const role = roleParam === "pujari" ? "pujari" : "devotee"
  const state = crypto.randomBytes(16).toString("hex")
  const redirectUri = `${req.nextUrl.origin}/api/auth/google/callback`
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  })
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
  res.cookies.set("pq_oauth_state", state, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 600, secure: process.env.NODE_ENV === "production" })
  res.cookies.set("pq_oauth_role", role, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 600, secure: process.env.NODE_ENV === "production" })
  return res
}
