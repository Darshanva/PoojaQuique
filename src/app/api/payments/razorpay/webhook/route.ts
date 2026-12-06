import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET
    if (!secret) return NextResponse.json({ success: false, error: "Webhook secret not configured" }, { status: 503 })

    const raw = await req.text()
    const signature = req.headers.get("x-razorpay-signature") || ""
    const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex")
    if (!signature || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) {
      return NextResponse.json({ success: false, error: "Invalid signature" }, { status: 400 })
    }

    const event = JSON.parse(raw) as { event?: string; payload?: unknown }
    console.log("[razorpay webhook]", event.event)
    // Handle: payment.captured, payment.failed, refund.processed etc. (DB update when DB is connected)
    return NextResponse.json({ success: true, received: true })
  } catch (err) {
    console.error("[api/payments/razorpay/webhook]", err)
    return NextResponse.json({ success: false, error: "Webhook error" }, { status: 500 })
  }
}
