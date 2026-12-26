import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { rateLimit } from "@/lib/redis"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { hashPassword } from "@/lib/password"
import { verifyAuthToken } from "@/lib/auth-tokens"
import { redisSetNx, isRedisConfigured } from "@/lib/redis"

const schema = z.object({ token: z.string().min(10), password: z.string().min(6).max(128) })

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "reset-password", 10, 900, { failClosed: true }); if (limited) return limited
    const ip = req.headers.get("x-forwarded-for") || "unknown"
    const rl = await rateLimit(`reset:${ip}`, 10, 600)
    if (!rl.ok) return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429 })
    const body = await req.json().catch(() => ({}))
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid payload" }, { status: 400 })
    const { token, password } = parsed.data
    const data = verifyAuthToken(token)
    if (!data || (data.purp && data.purp !== "reset")) {
      return NextResponse.json({ success: false, error: "Reset link is invalid or expired. Please request a new one." }, { status: 400 })
    }
    // Single-use: consume the reset token so it cannot be replayed.
    if (isRedisConfigured()) {
      const ttl = Math.max(1, Math.ceil((data.exp - Date.now()) / 1000))
      const used = await redisSetNx(`reset-used:${token}`, "1", ttl)
      if (!used) {
        return NextResponse.json({ success: false, error: "Reset link has already been used." }, { status: 400 })
      }
    }
    const passwordHash = await hashPassword(password)
    await prisma.user.update({ where: { id: data.uid }, data: { passwordHash } })
    return NextResponse.json({ success: true, message: "Password updated. Please log in." })
  } catch (err) {
    console.error("[api/auth/reset-password]", err)
    return NextResponse.json({ success: false, error: "Could not reset password. Please try again later." }, { status: 503 })
  }
}
