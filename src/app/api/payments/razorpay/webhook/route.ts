import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { prisma } from "@/lib/prisma"
import { redisSetNx, isRedisConfigured } from "@/lib/redis"

function timingSafeEq(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b))
}

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET
    if (!secret) return NextResponse.json({ success: false, error: "Webhook secret not configured" }, { status: 503 })

    const raw = await req.text()
    const signature = req.headers.get("x-razorpay-signature") || ""
    const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex")
    if (!timingSafeEq(expected, signature)) {
      return NextResponse.json({ success: false, error: "Invalid signature" }, { status: 400 })
    }

    type RzpEntity = { id?: unknown; order_id?: unknown; payment_id?: unknown; notes?: { bookingId?: unknown } }
    const event = JSON.parse(raw) as { event?: string; payload?: { payment?: { entity?: RzpEntity }; refund?: { entity?: RzpEntity }; order?: { entity?: RzpEntity } } }
    const eventId = req.headers.get("x-razorpay-event-id") || `${event.event || "event"}:${crypto.createHash("sha256").update(raw).digest("hex").slice(0, 24)}`
    // idempotency (best-effort)
    if (isRedisConfigured()) {
      const first = await redisSetNx(`rzp:webhook:${eventId}`, "1", 60 * 60 * 24 * 7)
      if (!first) return NextResponse.json({ success: true, received: true, duplicate: true })
    }

    const type = String(event.event || "")
    const paymentEntity = event?.payload?.payment?.entity
    const refundEntity = event?.payload?.refund?.entity
    const orderId = String(paymentEntity?.order_id || refundEntity?.order_id || "")
    const paymentId = String(paymentEntity?.id || refundEntity?.payment_id || "")
    const bookingId = String(paymentEntity?.notes?.bookingId || refundEntity?.notes?.bookingId || "")

    const findPayment = async () => {
      return prisma.payment.findFirst({
        where: {
          OR: [
            ...(orderId ? [{ razorpayOrderId: orderId }] : []),
            ...(paymentId ? [{ razorpayPaymentId: paymentId }] : []),
            ...(bookingId ? [{ bookingId }] : []),
          ],
        },
        select: { id: true, bookingId: true },
      })
    }

    if (type === "payment.captured" || type === "order.paid") {
      const p = await findPayment()
      if (p) {
        await prisma.payment.update({ where: { id: p.id }, data: { status: "PAID", ...(orderId ? { razorpayOrderId: orderId } : {}), ...(paymentId ? { razorpayPaymentId: paymentId } : {}) } }).catch(() => null)
      } else if (bookingId) {
        await prisma.payment.updateMany({ where: { bookingId }, data: { status: "PAID", ...(orderId ? { razorpayOrderId: orderId } : {}), ...(paymentId ? { razorpayPaymentId: paymentId } : {}) } }).catch(() => null)
      }
    } else if (type === "payment.failed") {
      const p = await findPayment()
      if (p) await prisma.payment.update({ where: { id: p.id }, data: { status: "FAILED", ...(orderId ? { razorpayOrderId: orderId } : {}), ...(paymentId ? { razorpayPaymentId: paymentId } : {}) } }).catch(() => null)
      else if (bookingId) await prisma.payment.updateMany({ where: { bookingId }, data: { status: "FAILED" } }).catch(() => null)
    } else if (type === "refund.processed" || type === "refund.created") {
      const p = await findPayment()
      if (p) {
        await prisma.payment.update({ where: { id: p.id }, data: { status: "REFUNDED" } }).catch(() => null)
        await prisma.booking.update({ where: { id: p.bookingId }, data: { status: "CANCELLED", refundRequested: true } }).catch(() => null)
      } else if (bookingId) {
        await prisma.payment.updateMany({ where: { bookingId }, data: { status: "REFUNDED" } }).catch(() => null)
        await prisma.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED", refundRequested: true } }).catch(() => null)
      }
    }

    console.log("[razorpay webhook] handled", type, { bookingId: bookingId || null, orderId: orderId || null })
    return NextResponse.json({ success: true, received: true })
  } catch (err) {
    console.error("[api/payments/razorpay/webhook]", err)
    return NextResponse.json({ success: false, error: "Webhook error" }, { status: 500 })
  }
}
