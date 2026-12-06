import { NextRequest, NextResponse } from "next/server"
import Razorpay from "razorpay"
import { z } from "zod"

const schema = z.object({
  amount: z.number().positive(), // INR
  currency: z.string().default("INR"),
  receipt: z.string().optional(),
  notes: z.record(z.string(), z.string()).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keyId || !keySecret) {
      return NextResponse.json({ success: false, error: "Razorpay not configured", demoFallback: true }, { status: 503 })
    }
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
    const { amount, currency, receipt, notes } = parsed.data

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret })
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt: receipt || `pq_${Date.now()}`,
      notes,
    })
    return NextResponse.json({ success: true, order, keyId })
  } catch (err) {
    console.error("[api/payments/razorpay/order]", err)
    return NextResponse.json({ success: false, error: "Could not create order" }, { status: 500 })
  }
}
