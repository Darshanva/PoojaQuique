import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { z } from "zod"

const schema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.RAZORPAY_KEY_SECRET
    if (!secret) return NextResponse.json({ success: false, error: "Razorpay not configured" }, { status: 503 })
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data

    const expected = crypto.createHmac("sha256", secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex")
    const ok = crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature))
    if (!ok) return NextResponse.json({ success: false, error: "Invalid signature" }, { status: 400 })

    // TODO: mark payment/booking paid in DB (requires bookingId in notes or lookup by orderId)
    return NextResponse.json({ success: true, verified: true })
  } catch (err) {
    console.error("[api/payments/razorpay/verify]", err)
    return NextResponse.json({ success: false, error: "Verification failed" }, { status: 500 })
  }
}
