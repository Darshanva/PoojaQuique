import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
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

export async function GET(req: NextRequest) {
  const limited = await limitOr429(req, "pujari:payouts:get", 60, 600); if (limited) return limited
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
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "pujari:payouts:post", 10, 600); if (limited) return limited
  const ctx = await requirePujari()
  if (ctx.error) return ctx.error
  const schema = z.object({ amount: z.number().positive().max(10000000) })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Enter a valid payout amount." }, { status: 400 })
  const amount = Number(parsed.data.amount)
  // Check-and-create atomically to avoid a race between concurrent payout requests.
  const result = await prisma.$transaction(async (tx) => {
    const [completedBookings, requested] = await Promise.all([
      tx.booking.findMany({ where: { pujariId: ctx.profile!.id, status: "COMPLETED" }, select: { fare: true } }),
      tx.payout.findMany({ where: { pujariId: ctx.profile!.id, status: { in: ["PENDING", "PROCESSING"] } }, select: { amount: true } }),
    ])
    const available = completedBookings.reduce((s, b) => s + Number(b.fare || 0), 0) - requested.reduce((s: number, p: { amount: unknown }) => s + Number(p.amount || 0), 0)
    if (amount > available) throw new Error("EXCEEDS")
    return tx.payout.create({ data: { pujariId: ctx.profile!.id, amount, status: PayoutStatus.PENDING } })
  }).catch((e) => (e instanceof Error && e.message === "EXCEEDS" ? "EXCEEDS" : null))
  if (result === "EXCEEDS") return NextResponse.json({ success: false, error: "Amount exceeds available earnings." }, { status: 400 })
  if (!result) return NextResponse.json({ success: false, error: "Could not create payout" }, { status: 500 })
  const payout = result
  return NextResponse.json({ success: true, payout: { id: payout.id, amount: Number(payout.amount), status: "pending", date: payout.createdAt.toISOString().slice(0, 10), method: "Bank transfer" } }, { status: 201 })
}
