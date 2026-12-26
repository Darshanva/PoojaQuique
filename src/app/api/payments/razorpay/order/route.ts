import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import Razorpay from "razorpay"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

const schema = z.object({
  amount: z.number().positive().max(10000000),
  currency: z.string().default("INR"),
  receipt: z.string().max(100).optional(),
  notes: z.record(z.string(), z.string().max(200)).optional(),
  bookingId: z.string().min(1).max(100),
})

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "payments:razorpay:order:post", 30, 600, { failClosed: true }); if (limited) return limited
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keyId || !keySecret) {
      return NextResponse.json({ success: false, error: "Razorpay not configured" }, { status: 503 })
    }
    const body = await req.json().catch(() => null)
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid order request" }, { status: 400 })
    const { amount, currency, receipt, notes, bookingId } = parsed.data

    if (!bookingId) {
      return NextResponse.json({ success: false, error: "bookingId required" }, { status: 400 })
    }
    const booking = await prisma.booking.findUnique({ where: { id: bookingId }, select: { id: true, customerId: true, fare: true } })
    if (!booking || (session.role !== "admin" && booking.customerId !== session.id)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }
    const fare = Number(booking.fare)
    if (!Number.isFinite(fare) || Math.abs(amount - fare) > 0.005) {
      return NextResponse.json({ success: false, error: "Amount does not match booking fare" }, { status: 400 })
    }

    const idem = req.headers.get("idempotency-key")?.trim();
    const idemKey = idem ? `idem:rzp:order:${session.id}:${idem.slice(0,128)}` : null;
    if (idemKey) { const { redisGet } = await import("@/lib/redis"); const ex = await redisGet(idemKey); if (ex) { try { return NextResponse.json(JSON.parse(ex), { headers: { "x-idempotent-replay":"1" } }) } catch {} } }
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret })
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt: receipt || `pq_${Date.now()}`,
      notes: { ...(notes || {}), ...(bookingId ? { bookingId } : {}), userId: session.id },
    })

    if (bookingId) {
      await prisma.payment.updateMany({ where: { bookingId }, data: { razorpayOrderId: String(order.id), amount } }).catch(() => null)
    }
    const payload = { success: true, order, keyId };
    if (idemKey) { const { redisSet } = await import("@/lib/redis"); await redisSet(idemKey, JSON.stringify(payload), 60*60*24).catch(()=>null) }
    return NextResponse.json(payload)
  } catch (err) {
    console.error("[api/payments/razorpay/order]", err)
    return NextResponse.json({ success: false, error: "Could not create order" }, { status: 500 })
  }
}
