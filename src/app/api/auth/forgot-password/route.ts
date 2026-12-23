import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { rateLimit } from "@/lib/redis"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { sendPasswordResetEmail } from "@/lib/email"
import { makeAuthToken } from "@/lib/auth-tokens"

const schema = z.object({ email: z.string().email() })

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "forgot-password", 5, 900, { failClosed: true }); if (limited) return limited
    const ip = req.headers.get("x-forwarded-for") || "unknown"
    const rl = await rateLimit(`forgot:${ip}`, 5, 600)
    if (!rl.ok) return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429 })
    const body = await req.json().catch(() => ({}))
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: "Valid email required" }, { status: 400 })
    const email = parsed.data.email.toLowerCase().trim()

    const user = await prisma.user.findUnique({ where: { email } }).catch(() => null)
    if (!user) {
      // Do not reveal whether the account exists
      return NextResponse.json({ success: true, message: "If an account exists, a reset link was generated." })
    }

    const token = makeAuthToken({ uid: user.id, email, purp: "reset", ttlMs: 1000 * 60 * 30 })
    const base = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin
    const resetLink = `${base}/auth/reset-password?token=${encodeURIComponent(token)}`

    try {
      await sendPasswordResetEmail(email, resetLink)
    } catch (e) {
      console.error("[auth] reset email failed", e instanceof Error ? e.message.slice(0, 300) : String(e).slice(0, 300))
      return NextResponse.json({ success: false, error: "Password reset email could not be sent. Please try again later." }, { status: 502 })
    }
    return NextResponse.json({ success: true, message: "Password reset email sent. Please check your inbox (and spam folder)." })
  } catch (err) {
    console.error("[api/auth/forgot-password]", err)
    return NextResponse.json({ success: false, error: "Could not process request. Please try again later." }, { status: 503 })
  }
}
