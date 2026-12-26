import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { z } from "zod"

const schema = z.object({
  bookingId: z.string().min(1).max(100),
  pujariId: z.string().min(1).max(100),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
  title: z.string().max(200).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const pujariId = searchParams.get("pujariId")
    const userId = searchParams.get("userId")
    const reviews = await prisma.review.findMany({
      where: { ...(pujariId ? { pujariId } : {}), ...(userId ? { userId } : {}) },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    })
    return NextResponse.json({ success: true, reviews })
  } catch (error) {
    console.error("GET /api/reviews error:", error)
    return NextResponse.json({ success: true, reviews: [] })
  }
}

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const limited = await limitOr429(req, "reviews:post", 30, 600); if (limited) return limited
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const parsed = schema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
    const { bookingId, pujariId, rating, comment, title } = parsed.data

    // A review must reference a real, completed booking owned by the caller.
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, customerId: true, pujariId: true, status: true },
    })
    if (!booking) return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 })
    if (session.role !== "admin" && booking.customerId !== session.id) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }
    if (booking.status !== "COMPLETED") {
      return NextResponse.json({ success: false, error: "Only completed bookings can be reviewed" }, { status: 400 })
    }
    if (booking.pujariId !== pujariId) {
      return NextResponse.json({ success: false, error: "pujariId does not match this booking" }, { status: 400 })
    }
    if (await prisma.review.findUnique({ where: { bookingId } })) {
      return NextResponse.json({ success: false, error: "Booking already reviewed" }, { status: 409 })
    }
    const review = await prisma.review.create({
      data: { bookingId, pujariId, rating, comment: comment || title || undefined, userId: session.id },
    })
    return NextResponse.json({ success: true, review }, { status: 201 })
  } catch (error) {
    console.error("POST /api/reviews error:", error)
    return NextResponse.json({ success: false, error: "Could not create review" }, { status: 500 })
  }
}
