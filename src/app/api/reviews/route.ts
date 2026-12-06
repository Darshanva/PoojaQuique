import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { z } from "zod"

const schema = z.object({
  bookingId: z.string().min(1),
  pujariId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const pujariId = searchParams.get("pujariId")
  const userId = searchParams.get("userId")
  const reviews = await prisma.review.findMany({
    where: { ...(pujariId ? { pujariId } : {}), ...(userId ? { userId } : {}) },
    orderBy: { createdAt: "desc" },
    take: 100,
  })
  return NextResponse.json({ success: true, reviews })
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
  const review = await prisma.review.create({ data: { ...parsed.data, userId: session.id } })
  return NextResponse.json({ success: true, review }, { status: 201 })
}
