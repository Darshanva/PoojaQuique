import { NextRequest, NextResponse } from "next/server"
import { rateLimit } from "@/lib/redis"
import crypto from "crypto"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { sendPasswordResetEmail } from "@/lib/email"

const schema = z.object({ email: z.string().email() })
const SECRET = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "pujaquick-dev-secret-change-me"

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url")
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown"
    const rl = await rateLimit(`forgot:${ip}`, 5, 600)
    if (!rl.ok) return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429 })
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: "Valid email required" }, { status: 400 })
    const email = parsed.data.email.toLowerCase().trim()

    // Do not reveal whether user exists
    const user = await prisma.user.findUnique({ where: { email } }).catch(() => null)
    if (!user) {
      return NextResponse.json({ success: true, message: "If an account exists, a reset link was generated." })
    }

    const exp = Date.now() + 1000 * 60 * 30
    const payload = Buffer.from(JSON.stringify({ uid: user.id, email, exp })).toString("base64url")
    const token = `${payload}.${sign(payload)}`
    const base = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin
    const resetLink = `${base}/auth/reset-password?token=${encodeURIComponent(token)}`

    try {
      await sendPasswordResetEmail(email, resetLink)
    } catch (e) {
      console.error("[auth] reset email failed", e)
      // Do not expose email delivery details
    }
    return NextResponse.json({
      success: true,
      message: "If an account exists, a reset link was sent.",
      ...(process.env.NODE_ENV !== "production" ? { devResetLink: resetLink } : {}),
    })
  } catch (err) {
    console.error("[api/auth/forgot-password]", err)
    return NextResponse.json({ success: false, error: "Could not process request" }, { status: 503 })
  }
}
