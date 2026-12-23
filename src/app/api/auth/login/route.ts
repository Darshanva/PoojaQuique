import { NextRequest, NextResponse } from "next/server"
import { limitOr429, assertSameOrigin } from "@/lib/api-guard"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { verifyPassword } from "@/lib/password"
import { Role } from "@prisma/client"
import { setSessionCookie } from "@/lib/auth-session"

const bodySchema = z.object({
  identifier: z.string().min(3).max(200),
  password: z.string().min(1).max(200),
})

function publicUser(u: {
  id: string
  name: string
  email: string | null
  phone: string | null
  role: Role
}) {
  return {
    id: u.id,
    name: u.name,
    email: u.email ?? "",
    phone: u.phone ?? undefined,
    role:
      u.role === Role.PUJARI
        ? "pujari"
        : u.role === Role.ADMIN
          ? "admin"
          : "devotee",
  }
}

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "login", 15, 600, { failClosed: true }); if (limited) return limited
    const json = await req.json().catch(() => null)
    const parsed = bodySchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials payload." },
        { status: 400 }
      )
    }

    const { identifier, password } = parsed.data
    const idLower = identifier.trim().toLowerCase()
    const digits = identifier.replace(/\D/g, "")

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: idLower },
          { phone: identifier },
          ...(digits.length >= 10 ? [{ phone: digits }] : []),
        ],
      },
    })

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { success: false, error: "No account found for those credentials." },
        { status: 401 }
      )
    }

    const ok = await verifyPassword(password, user.passwordHash)
    if (!ok) {
      return NextResponse.json(
        { success: false, error: "Incorrect password. Please try again." },
        { status: 401 }
      )
    }

    // Email verification gate: only when a verification email was actually sent
    // (accounts created while email was unavailable are not locked out).
    if (!user.emailVerifiedAt && user.verificationSentAt) {
      return NextResponse.json(
        { success: false, needsVerification: true, error: "Please verify your email first. Check your inbox for the verification link, or resend it below." },
        { status: 403 }
      )
    }

    const sessionUser = publicUser(user)
    await setSessionCookie({ id: sessionUser.id, name: sessionUser.name, email: sessionUser.email, phone: sessionUser.phone, role: sessionUser.role as "devotee" | "pujari" | "admin" })
    return NextResponse.json({
      success: true,
      user: sessionUser,
    })
  } catch (err) {
    console.error("[api/auth/login]", err)
    return NextResponse.json(
      {
        success: false,
        error: "Authentication service unavailable.",
        
      },
      { status: 503 }
    )
  }
}
