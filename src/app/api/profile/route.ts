import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

export async function GET(req: NextRequest) {
  const limited = await limitOr429(req, "profile:get", 120, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      id: true, name: true, email: true, phone: true, role: true, image: true, createdAt: true,
      pujariProfile: { select: { id: true, shopName: true, bio: true, city: true, languages: true, specialities: true, experienceYrs: true, documents: true, isVerified: true, trustScore: true, ratingAvg: true, reviewCount: true, isOnline: true, acceptingBookings: true } },
    },
  })
  return NextResponse.json({ success: true, user })
}

export async function PATCH(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "profile:patch", 30, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const schema = z.object({ name: z.string().min(1).max(120).optional(), phone: z.string().max(30).optional(), image: z.string().max(2000).optional(), city: z.string().max(120).optional(), languages: z.array(z.string().max(60)).max(30).optional(), experienceYrs: z.number().int().min(0).max(100).optional(), specialities: z.array(z.string().max(80)).max(50).optional(), documents: z.array(z.string().max(2000)).max(20).optional(), bio: z.string().max(2000).optional(), shopName: z.string().max(200).optional() })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
  const body = parsed.data
  const user = await prisma.user.update({ where: { id: session.id }, data: { ...(body.name ? { name: body.name } : {}), ...(body.phone ? { phone: body.phone } : {}), ...(body.image ? { image: body.image } : {}) }, select: { id: true, name: true, email: true, phone: true, role: true, image: true } })
  // Pujari-owned profile fields
  const pujariData: Record<string, unknown> = {}
  if (body.city !== undefined) pujariData.city = body.city
  if (Array.isArray(body.languages)) pujariData.languages = body.languages
  if (typeof body.experienceYrs === "number") pujariData.experienceYrs = body.experienceYrs
  if (Array.isArray(body.specialities)) pujariData.specialities = body.specialities
  if (Array.isArray(body.documents)) pujariData.documents = body.documents
  if (body.bio !== undefined) pujariData.bio = body.bio
  if (body.shopName !== undefined) pujariData.shopName = body.shopName
  let pujariProfile = null
  if (Object.keys(pujariData).length > 0) {
    const existing = await prisma.pujari.findUnique({ where: { userId: session.id }, select: { id: true } }).catch(() => null)
    if (existing) {
      pujariProfile = await prisma.pujari.update({ where: { id: existing.id }, data: pujariData }).catch(() => null)
    }
  }
  return NextResponse.json({ success: true, user, pujariProfile })
}
