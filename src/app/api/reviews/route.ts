import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { z } from "zod"

const schema = z.object({
  bookingId: z.string().optional().default("general"),
  pujariId: z.string().optional().default("general"),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
  title: z.string().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const pujariId = searchParams.get("pujariId")
    const userId = searchParams.get("userId")
    const session = await getSessionUser().catch(() => null)
    const effectiveUserId = userId || (!pujariId ? session?.id : undefined)
    const reviews = await prisma.review.findMany({
      where: { ...(pujariId ? { pujariId } : {}), ...(effectiveUserId ? { userId: effectiveUserId } : {}) },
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
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
  const review = await prisma.review.create({ data: { bookingId: parsed.data.bookingId, pujariId: parsed.data.pujariId, rating: parsed.data.rating, comment: parsed.data.comment || parsed.data.title || undefined, userId: session.id } })
  return NextResponse.json({ success: true, review }, { status: 201 })
}
