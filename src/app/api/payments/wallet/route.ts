import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

const schema = z.object({ bookingId: z.string().min(1).max(100) })

/** Pay a booking from the caller's real DB wallet balance and mark Payment PAID. */
export async function POST(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "payments:wallet:post", 20, 600); if (limited) return limited
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
  const booking = await prisma.booking.findUnique({ where: { id: parsed.data.bookingId }, select: { id: true, customerId: true, fare: true, status: true } })
  if (!booking) return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 })
  if (booking.customerId !== session.id && session.role !== "admin") {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
  }
  if (booking.status === "CANCELLED" || booking.status === "COMPLETED") {
    return NextResponse.json({ success: false, error: "This booking can no longer be paid." }, { status: 400 })
  }
  const amount = Number(booking.fare)
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ success: false, error: "Invalid booking amount" }, { status: 400 })
  }
  const existing = await prisma.payment.findUnique({ where: { bookingId: booking.id }, select: { status: true } })
  if (existing?.status === "PAID") return NextResponse.json({ success: true, alreadyPaid: true })

  const result = await prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.upsert({
      where: { userId: booking.customerId },
      create: { userId: booking.customerId, balance: 0, currency: "INR" },
      update: {},
    })
    const debited = await tx.wallet.updateMany({
      where: { id: wallet.id, balance: { gte: amount } },
      data: { balance: { decrement: amount } },
    })
    if (debited.count === 0) return null
    await tx.walletTransaction.create({
      data: { walletId: wallet.id, amount, type: "debit", description: `Payment for booking ${booking.id.slice(0, 8)}` },
    })
    await tx.payment.upsert({
      where: { bookingId: booking.id },
      create: { bookingId: booking.id, amount, status: "PAID" },
      update: { status: "PAID", amount },
    })
    return tx.wallet.findUnique({ where: { id: wallet.id }, include: { transactions: { orderBy: { createdAt: "desc" }, take: 50 } } })
  })
  if (!result) return NextResponse.json({ success: false, error: "Insufficient wallet balance." }, { status: 400 })
  return NextResponse.json({ success: true, paid: true, wallet: result })
}
