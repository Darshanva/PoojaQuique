import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyAuthToken } from "@/lib/auth-tokens"

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin
  const token = req.nextUrl.searchParams.get("token") || ""
  const data = verifyAuthToken(token)
  if (!data || data.purp !== "verify") {
    return NextResponse.redirect(new URL("/auth/login?error=verification_expired", origin))
  }
  const user = await prisma.user.findUnique({ where: { id: data.uid }, select: { id: true, emailVerifiedAt: true } }).catch(() => null)
  if (!user) return NextResponse.redirect(new URL("/auth/login?error=verification_expired", origin))
  if (!user.emailVerifiedAt) {
    await prisma.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() } }).catch(() => null)
  }
  return NextResponse.redirect(new URL("/auth/login?verified=1", origin))
}
