import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { auditLog } from "@/lib/audit"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { sendPujariVerificationEmail } from "@/lib/email"

async function requireAdmin() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  if (session.role !== "admin") return NextResponse.json({ success: false, error: "Admin required" }, { status: 403 })
  return null
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "200", 10) || 200, 1), 500)
  const guard = await requireAdmin(); if (guard) return guard
  const pujaris = await prisma.pujari.findMany({
    include: { user: { select: { name: true, email: true, phone: true, createdAt: true } }, bookings: { select: { fare: true, status: true } } },
    orderBy: { createdAt: "desc" },
      take: limit,
  })
  const mapped = pujaris.map((p) => ({
    id: p.id,
    userId: p.userId,
    name: p.user?.name || p.shopName || "Pujari",
    email: p.user?.email ?? "",
    phone: p.user?.phone ?? "",
    rating: p.ratingAvg,
    trustScore: p.trustScore,
    status: p.isVerified ? "verified" : "pending",
    isVerified: p.isVerified,
    city: p.city ?? "",
    totalBookings: p.bookings.length,
    totalEarnings: p.bookings.filter((b) => b.status === "COMPLETED" || b.status === "ACCEPTED" || b.status === "ONGOING").reduce((s, b) => s + Number(b.fare || 0), 0),
    joinDate: (p.user?.createdAt ? p.user.createdAt.toISOString().slice(0, 10) : ""),
    documents: Array.isArray(p.documents) ? (p.documents as unknown[]).filter((d): d is string => typeof d === "string").slice(0, 20) : [],
  }))
  return NextResponse.json({ success: true, pujaris: mapped })
}

const patchSchema = z.object({ id: z.string().min(1), isVerified: z.boolean() })
export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin(); if (guard) return guard
  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid payload." }, { status: 400 })
  const session = await getSessionUser()
  const updated = await prisma.pujari.update({
    where: { id: parsed.data.id },
    data: { isVerified: parsed.data.isVerified, ...(parsed.data.isVerified ? { acceptingBookings: true } : {}) },
  }).catch(() => null)
  if (!updated) return NextResponse.json({ success: false, error: "Pujari not found" }, { status: 404 })
  await auditLog({ actorId: session?.id, actorRole: session?.role, action: "admin.pujari.verify", entity: "Pujari", entityId: updated.id, meta: { isVerified: updated.isVerified } })
  if (parsed.data.isVerified) {
    const u = await prisma.user.findUnique({ where: { id: updated.userId }, select: { name: true, email: true } }).catch(() => null)
    if (u?.email) {
      await sendPujariVerificationEmail(u.email, u.name).catch((e) => {
        console.error("[admin/pujaris] verification email failed:", e instanceof Error ? e.message.slice(0, 250) : String(e).slice(0, 250))
      })
    }
  }
  return NextResponse.json({ success: true, pujari: { id: updated.id, isVerified: updated.isVerified } })
}

export async function DELETE(req: NextRequest) {
  const guard = await requireAdmin(); if (guard) return guard
  const id = req.nextUrl.searchParams.get("id") || ""
  if (!id) return NextResponse.json({ success: false, error: "Pujari id required." }, { status: 400 })
  const session = await getSessionUser()
  const updated = await prisma.pujari.delete({ where: { id } }).catch(() => null)
  if (!updated) return NextResponse.json({ success: false, error: "Pujari not found" }, { status: 404 })
  await auditLog({ actorId: session?.id, actorRole: session?.role, action: "admin.pujari.delete", entity: "Pujari", entityId: id })
  return NextResponse.json({ success: true })
}
