import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const createSchema = z.object({
  slug: z.string().min(2),
  name: z.string().min(2),
  description: z.string().optional(),
  durationMin: z.number().int().positive().optional(),
  basePrice: z.number().int().nonnegative(),
  category: z.string().optional(),
  popular: z.boolean().optional(),
  imageUrl: z.string().url().optional(),
})

export async function GET() {
  try {
    const services = await prisma.service.findMany({ orderBy: { popular: "desc" } })
    return NextResponse.json({ success: true, services })
  } catch (err) {
    console.error("[api/services GET]", err)
    return NextResponse.json({ success: false, error: "Database unavailable", services: [] }, { status: 503 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = createSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
    const s = await prisma.service.create({ data: { ...parsed.data, durationMin: parsed.data.durationMin ?? 90 } })
    return NextResponse.json({ success: true, service: s }, { status: 201 })
  } catch (err) {
    console.error("[api/services POST]", err)
    return NextResponse.json({ success: false, error: "Could not create service" }, { status: 503 })
  }
}
