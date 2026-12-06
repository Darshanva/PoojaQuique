import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { hashPassword } from "@/lib/password"

const schema = z.object({ token: z.string().min(10), password: z.string().min(6).max(128) })
const SECRET = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "pujaquick-dev-secret-change-me"

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url")
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid payload" }, { status: 400 })
    const { token, password } = parsed.data
    const [payload, sig] = token.split(".")
    if (!payload || !sig) return NextResponse.json({ success: false, error: "Invalid token" }, { status: 400 })
    const expected = sign(payload)
    try {
      if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
        return NextResponse.json({ success: false, error: "Invalid token" }, { status: 400 })
      }
    } catch {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 400 })
    }
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { uid: string; email: string; exp: number }
    if (!data?.uid || !data?.exp || Date.now() > data.exp) {
      return NextResponse.json({ success: false, error: "Token expired" }, { status: 400 })
    }
    const passwordHash = await hashPassword(password)
    await prisma.user.update({ where: { id: data.uid }, data: { passwordHash } })
    return NextResponse.json({ success: true, message: "Password updated. Please log in." })
  } catch (err) {
    console.error("[api/auth/reset-password]", err)
    return NextResponse.json({ success: false, error: "Could not reset password" }, { status: 503 })
  }
}
