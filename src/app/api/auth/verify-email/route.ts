import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyAuthToken } from "@/lib/auth-tokens"
import { limitOr429 } from "@/lib/api-guard"

export async function GET(req: NextRequest) {
  const limited = await limitOr429(req, "auth:verify:get", 30, 600); if (limited) return limited
  const token = (req.nextUrl.searchParams.get("token") || "").trim()
  if (!token || token.length > 500) {
    return NextResponse.redirect(new URL("/auth/login?error=invalid_token", req.url))
  }
  try {
    const data = verifyAuthToken(token)
    if (!data || data.purp !== "verify") return NextResponse.redirect(new URL("/auth/login?error=invalid_or_expired_token", req.url))
    await prisma.user.update({ where: { id: data.uid }, data: { emailVerifiedAt: new Date() } }).catch(() => null)
    return NextResponse.redirect(new URL("/auth/login?verified=1", req.url))
  } catch (err) {
    console.error("[api/auth/verify-email]", err)
    return NextResponse.redirect(new URL("/auth/login?error=verification_failed", req.url))
  }
}
