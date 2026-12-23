import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { rateLimit } from "@/lib/redis"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { sendEmailVerificationEmail } from "@/lib/email"
import { makeAuthToken } from "@/lib/auth-tokens"

const schema = z.object({ email: z.string().email() })

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "resend-verification", 5, 900, { failClosed: true }); if (limited) return limited
    const ip = req.headers.get("x-forwarded-for") || "unknown"
    const rl = await rateLimit(`resend-verify:${ip}`, 5, 600)
    if (!rl.ok) return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429 })
    const parsed = schema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return NextResponse.json({ success: false, error: "Valid email required" }, { status: 400 })
    const email = parsed.data.email.toLowerCase().trim()
    const user = await prisma.user.findUnique({ where: { email } }).catch(() => null)
    if (!user) return NextResponse.json({ success: true, message: "If an account exists, a verification email was sent." })
    if (user.emailVerifiedAt) return NextResponse.json({ success: true, message: "Email already verified. Please sign in." })
    const token = makeAuthToken({ uid: user.id, email, purp: "verify", ttlMs: 1000 * 60 * 60 * 24 })
    const base = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin
    const link = `${base}/api/auth/verify-email?token=${encodeURIComponent(token)}`
    try {
      await sendEmailVerificationEmail(email, link)
    } catch (e) {
      console.error("[auth] verification email failed", e instanceof Error ? e.message.slice(0, 300) : String(e).slice(0, 300))
      return NextResponse.json({ success: false, error: "Verification email could not be sent. Please try again later." }, { status: 502 })
    }
    await prisma.user.update({ where: { id: user.id }, data: { verificationSentAt: new Date() } }).catch(() => null)
    return NextResponse.json({ success: true, message: "Verification email sent. Please check your inbox." })
  } catch (err) {
    console.error("[api/auth/resend-verification]", err)
    return NextResponse.json({ success: false, error: "Could not send verification email. Please try again later." }, { status: 503 })
  }
}
