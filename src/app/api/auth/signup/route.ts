import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { rateLimit } from "@/lib/redis"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { hashPassword } from "@/lib/password"
import { Role } from "@prisma/client"
import { setSessionCookie } from "@/lib/auth-session"
import { sendWelcomeEmail, sendEmailVerificationEmail } from "@/lib/email"
import { makeAuthToken } from "@/lib/auth-tokens"

const bodySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(6).max(128),
  phone: z.string().min(10).max(15).optional(),
  role: z.enum(["devotee", "pujari"]).default("devotee"),
  city: z.string().max(80).optional(),
  languages: z.array(z.string().max(40)).max(10).optional(),
  experienceYrs: z.number().int().min(0).max(70).optional(),
  specialities: z.array(z.string().max(80)).max(20).optional(),
  documents: z.array(z.string().max(500)).max(10).optional(),
})

function mapRole(role: string): Role {
  if (role === "pujari") return Role.PUJARI
  if (role === "admin") return Role.ADMIN
  return Role.CUSTOMER
}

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
    const limited = await limitOr429(req, "signup", 10, 3600, { failClosed: true }); if (limited) return limited
    const ip = req.headers.get("x-forwarded-for") || "unknown"
    const rl = await rateLimit(`signup:${ip}`, 10, 600)
    if (!rl.ok) return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429 })
    const raw = await req.json().catch(() => ({})) as Record<string, unknown>
    const json: Record<string, unknown> = { ...raw }
    if (typeof json.name === "string") json.name = json.name.trim()
    if (typeof json.email === "string") json.email = json.email.trim()
    if (typeof json.phone === "string") {
      const p = json.phone.trim()
      if (!p) delete json.phone
      else json.phone = p.replace(/\D/g, "")
    }
    const parsed = bodySchema.safeParse(json)
    if (!parsed.success) {
      const flat = parsed.error.flatten();
      const fieldMsgs = Object.entries(flat.fieldErrors||{}).flatMap(([k,v])=> (Array.isArray(v)?v:[]).map((m)=>String(k)+': '+String(m)));
      const msg = [...flat.formErrors, ...fieldMsgs].join('. ') || 'Invalid input.';
      return NextResponse.json({ success: false, error: msg }, { status: 400 })
    }

    const { name, email, password, phone, role, city, languages, experienceYrs, specialities, documents } = parsed.data
    const emailNorm = email.toLowerCase().trim()

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: emailNorm },
          ...(phone ? [{ phone }] : []),
        ],
      },
    })
    if (existing) {
      return NextResponse.json(
        { success: false, error: "An account with this email or phone already exists." },
        { status: 409 }
      )
    }

    const passwordHash = await hashPassword(password)
    const prismaRole = mapRole(role)

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: emailNorm,
        phone: phone?.trim() || null,
        passwordHash,
        role: prismaRole,
        ...(prismaRole === Role.PUJARI
          ? {
              pujariProfile: {
                create: {
                  shopName: name.trim(),
                  // PENDING_VERIFICATION until an admin verifies (isVerified=false)
                  isVerified: false,
                  trustScore: 0,
                  city: city?.trim() || null,
                  languages: languages || [],
                  experienceYrs: experienceYrs || 0,
                  specialities: specialities || [],
                  documents: documents || [],
                  isOnline: false,
                  acceptingBookings: false,
                },
              },
            }
          : {}),
        wallet: {
          create: {
            balance: 0,
            currency: "INR",
          },
        },
      },
    })

    // Welcome + verification emails (awaited; failures logged honestly,
    // account creation itself does not fail because of email delivery)
    let welcomeSent = false
    let verificationSent = false
    if (emailNorm) {
      try {
        await sendWelcomeEmail(emailNorm, name.trim())
        welcomeSent = true
      } catch (e) {
        console.error("[auth] welcome email failed:", e instanceof Error ? e.message.slice(0, 300) : String(e).slice(0, 300))
      }
      try {
        const token = makeAuthToken({ uid: user.id, email: emailNorm, purp: "verify", ttlMs: 1000 * 60 * 60 * 24 })
        const link = `${req.nextUrl.origin}/api/auth/verify-email?token=${encodeURIComponent(token)}`
        await sendEmailVerificationEmail(emailNorm, link)
        verificationSent = true
        await prisma.user.update({ where: { id: user.id }, data: { verificationSentAt: new Date() } }).catch(() => null)
      } catch (e) {
        console.error("[auth] verification email failed:", e instanceof Error ? e.message.slice(0, 300) : String(e).slice(0, 300))
      }
    }

    const sessionUser = publicUser(user)
    await setSessionCookie({ id: sessionUser.id, name: sessionUser.name, email: sessionUser.email, phone: sessionUser.phone, role: sessionUser.role as "devotee" | "pujari" | "admin" })
    return NextResponse.json({
      success: true,
      user: sessionUser,
      email: { welcomeSent, verificationSent },
    })
  } catch (err) {
    console.error("[api/auth/signup]", err)
        return NextResponse.json(
      {
        success: false,
        error:
          "Authentication service unavailable.",
        
      },
      { status: 503 }
    )
  }
}
