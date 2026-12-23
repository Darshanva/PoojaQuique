import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { PayoutStatus } from "@prisma/client"

async function requirePujari() {
  const session = await getSessionUser()
  if (!session) return { error: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }) }
  const profile = await prisma.pujari.findUnique({ where: { userId: session.id } }).catch(() => null)
  if (!profile) return { error: NextResponse.json({ success: false, error: "Pujari profile not found" }, { status: 404 }) }
  return { session, profile }
}

export async function GET() {
  const ctx = await requirePujari()
  if (ctx.error) return ctx.error
  const [payouts, completedBookings, requested] = await Promise.all([
    prisma.payout.findMany({ where: { pujariId: ctx.profile!.id }, orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.booking.findMany({ where: { pujariId: ctx.profile!.id, status: "COMPLETED" }, select: { fare: true } }),
    prisma.payout.findMany({ where: { pujariId: ctx.profile!.id, status: { in: ["PENDING", "PROCESSING"] } }, select: { amount: true } }).catch(() => [] as Array<{ amount: unknown }>),
  ])
  const earned = completedBookings.reduce((s, b) => s + Number(b.fare || 0), 0)
  const pendingRequested = requested.reduce((s: number, p: { amount: unknown }) => s + Number(p.amount || 0), 0)
  return NextResponse.json({
    success: true,
    payouts: payouts.map((p) => ({ id: p.id, amount: Number(p.amount || 0), method: "Bank transfer", status: p.status === "PAID" ? "processed" : p.status === "FAILED" ? "failed" : "pending", date: p.createdAt.toISOString().slice(0, 10) })),
    available: Math.max(0, earned - pendingRequested),
    earned,
  })
}

export async function POST(req: NextRequest) {
  const ctx = await requirePujari()
  if (ctx.error) return ctx.error
  const body = await req.json().catch(() => ({})) as { amount?: number }
  const amount = Number(body.amount)
  if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ success: false, error: "Enter a valid payout amount." }, { status: 400 })
  const [completedBookings, requested] = await Promise.all([
    prisma.booking.findMany({ where: { pujariId: ctx.profile!.id, status: "COMPLETED" }, select: { fare: true } }),
    prisma.payout.findMany({ where: { pujariId: ctx.profile!.id, status: { in: ["PENDING", "PROCESSING"] } }, select: { amount: true } }).catch(() => [] as Array<{ amount: unknown }>),
  ])
  const available = completedBookings.reduce((s, b) => s + Number(b.fare || 0), 0) - requested.reduce((s: number, p: { amount: unknown }) => s + Number(p.amount || 0), 0)
  if (amount > available) return NextResponse.json({ success: false, error: "Amount exceeds available earnings (₹" + Math.max(0, available).toLocaleString("en-IN") + ")." }, { status: 400 })
  const payout = await prisma.payout.create({ data: { pujariId: ctx.profile!.id, amount, status: PayoutStatus.PENDING } })
  return NextResponse.json({ success: true, payout: { id: payout.id, amount: Number(payout.amount), status: "pending", date: payout.createdAt.toISOString().slice(0, 10), method: "Bank transfer" } }, { status: 201 })
}
