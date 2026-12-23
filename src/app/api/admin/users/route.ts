import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { auditLog } from "@/lib/audit"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { hashPassword } from "@/lib/password"
import { Role } from "@prisma/client"

async function requireAdmin() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  if (session.role !== "admin") return NextResponse.json({ success: false, error: "Admin required" }, { status: 403 })
  return null
}

function pub(u: { id: string; name: string; email: string | null; phone: string | null; role: Role; createdAt: Date; _count?: { bookings: number } }) {
  return {
    id: u.id, name: u.name, email: u.email ?? "", phone: u.phone ?? "",
    role: u.role === Role.PUJARI ? "pujari" : u.role === Role.ADMIN ? "admin" : "customer",
    status: "active", joinDate: u.createdAt.toISOString().slice(0, 10), bookings: u._count?.bookings ?? 0,
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "200", 10) || 200, 1), 500)
  const guard = await requireAdmin(); if (guard) return guard
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true, _count: { select: { bookings: true } } }, orderBy: { createdAt: "desc" },
      take: limit, })
  return NextResponse.json({ success: true, users: users.map(pub) })
}

const createSchema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(6), role: z.enum(["customer", "pujari", "admin"]).default("customer") })
export async function POST(req: NextRequest) {
  const guard = await requireAdmin(); if (guard) return guard
  const parsed = createSchema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid user details." }, { status: 400 })
  const { name, email, password, role } = parsed.data
  const emailNorm = email.toLowerCase().trim()
  const existing = await prisma.user.findUnique({ where: { email: emailNorm } })
  if (existing) return NextResponse.json({ success: false, error: "Email already in use." }, { status: 409 })
  const prismaRole = role === "pujari" ? Role.PUJARI : role === "admin" ? Role.ADMIN : Role.CUSTOMER
  const user = await prisma.user.create({
    data: {
      name: name.trim(), email: emailNorm, passwordHash: await hashPassword(password), role: prismaRole,
      ...(prismaRole === Role.PUJARI ? { pujariProfile: { create: { shopName: name.trim(), isVerified: false, trustScore: 0, isOnline: false, acceptingBookings: false } } } : {}),
      wallet: { create: { balance: 0, currency: "INR" } },
    },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  })
  return NextResponse.json({ success: true, user: pub({ ...user, _count: { bookings: 0 } }) }, { status: 201 })
}

const patchSchema = z.object({ id: z.string().min(1), name: z.string().min(2).optional(), role: z.enum(["customer", "pujari", "admin"]).optional() })
export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin(); if (guard) return guard
  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success || (!parsed.data.name && !parsed.data.role)) return NextResponse.json({ success: false, error: "Nothing to update." }, { status: 400 })
  const { id, name, role } = parsed.data
  const user = await prisma.user.update({
    where: { id },
    data: { ...(name ? { name: name.trim() } : {}), ...(role ? { role: role === "pujari" ? Role.PUJARI : role === "admin" ? Role.ADMIN : Role.CUSTOMER } : {}) },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true, _count: { select: { bookings: true } } },
  }).catch(() => null)
  if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
  return NextResponse.json({ success: true, user: pub(user) })
}

export async function DELETE(req: NextRequest) {
  const guard = await requireAdmin(); if (guard) return guard
  const id = req.nextUrl.searchParams.get("id") || ""
  if (!id) return NextResponse.json({ success: false, error: "User id required." }, { status: 400 })
  const session = await getSessionUser()
  if (session && session.id === id) return NextResponse.json({ success: false, error: "You cannot delete your own admin account." }, { status: 400 })
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } })
  if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
  // Clean dependent rows (relations without cascade), then delete user (pujari profile cascades)
  await prisma.booking.deleteMany({ where: { customerId: id } }).catch(() => null)
  await prisma.review.deleteMany({ where: { userId: id } }).catch(() => null)
  await prisma.notification.deleteMany({ where: { userId: id } }).catch(() => null)
  await prisma.walletTransaction.deleteMany({ where: { wallet: { userId: id } } }).catch(() => null)
  await prisma.wallet.deleteMany({ where: { userId: id } }).catch(() => null)
  await prisma.$executeRawUnsafe(`DELETE FROM "FamilyMember" WHERE "userId"=$1`, id).catch(() => null)
  await prisma.$executeRawUnsafe(`DELETE FROM "Favorite" WHERE "userId"=$1`, id).catch(() => null)
  await prisma.$executeRawUnsafe(`DELETE FROM "SupportTicket" WHERE "userId"=$1`, id).catch(() => null)
  await prisma.$executeRawUnsafe(`DELETE FROM "Address" WHERE "userId"=$1`, id).catch(() => null)
  await prisma.user.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
