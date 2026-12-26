import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import crypto from "crypto"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"

const schema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  bookingId: z.string().max(100).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "payments:razorpay:verify:post", 30, 600, { failClosed: true }); if (limited) return limited
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const secret = process.env.RAZORPAY_KEY_SECRET
    if (!secret) return NextResponse.json({ success: false, error: "Razorpay not configured" }, { status: 503 })
    const body = await req.json().catch(() => null)
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid verification payload" }, { status: 400 })
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = parsed.data

    const expected = crypto.createHmac("sha256", secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex")
    const ok = expected.length === razorpay_signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature))
    if (!ok) return NextResponse.json({ success: false, error: "Invalid signature" }, { status: 400 })

    const idem = req.headers.get("idempotency-key")?.trim();
    const idemKey = idem ? `idem:rzp:verify:${session.id}:${idem.slice(0,128)}` : null;
    if (idemKey) { const { redisGet } = await import("@/lib/redis"); const ex = await redisGet(idemKey); if (ex) { try { return NextResponse.json(JSON.parse(ex), { headers: { "x-idempotent-replay":"1" } }) } catch {} } }
    // Resolve the payment strictly from the signed order/payment ids so a
    // forged bookingId can never mark an arbitrary booking PAID.
    const payment = await prisma.payment.findFirst({
      where: { OR: [{ razorpayOrderId: razorpay_order_id }, { razorpayPaymentId: razorpay_payment_id }] },
      select: { id: true, bookingId: true, amount: true, status: true },
    })
    if (!payment) {
      return NextResponse.json({ success: false, error: "Payment not found for this order" }, { status: 404 })
    }
    if (bookingId && payment.bookingId !== bookingId) {
      return NextResponse.json({ success: false, error: "bookingId does not match this payment" }, { status: 400 })
    }
    if (bookingId) {
      const booking = await prisma.booking.findUnique({ where: { id: bookingId }, select: { customerId: true, fare: true } })
      if (!booking || (session.role !== "admin" && booking.customerId !== session.id)) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
      }
      const fare = Number(booking.fare)
      if (!Number.isFinite(fare) || Math.abs(Number(payment.amount) - fare) > 0.005) {
        return NextResponse.json({ success: false, error: "Amount mismatch for booking" }, { status: 400 })
      }
    }
    if (payment.status !== "PAID") {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: "PAID", razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id } })
    }
    const payload = { success: true, verified: true };
    if (idemKey) { const { redisSet } = await import("@/lib/redis"); await redisSet(idemKey, JSON.stringify(payload), 60*60*24).catch(()=>null) }
    return NextResponse.json(payload)
  } catch (err) {
    console.error("[api/payments/razorpay/verify]", err)
    return NextResponse.json({ success: false, error: "Verification failed" }, { status: 500 })
  }
}
