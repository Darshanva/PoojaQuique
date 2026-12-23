import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { getSessionUser } from "@/lib/auth-session"
import { redisDel } from "@/lib/redis"

const patchSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  durationMin: z.number().int().positive().optional(),
  basePrice: z.number().int().nonnegative().optional(),
  category: z.string().optional(),
  popular: z.boolean().optional(),
  imageUrl: z.string().url().optional(),
})

async function requireAdmin() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  if (session.role !== "admin") return NextResponse.json({ success: false, error: "Admin required" }, { status: 403 })
  return null
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(); if (guard) return guard
  try {
    const { id } = await ctx.params
    const body = await req.json()
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
    const service = await prisma.service.update({ where: { id }, data: parsed.data })
    await redisDel("cache:services:all").catch(() => null)
    return NextResponse.json({ success: true, service })
  } catch (err) {
    console.error("[api/services/:id PATCH]", err)
    return NextResponse.json({ success: false, error: "Could not update service" }, { status: 503 })
  }
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(); if (guard) return guard
  try {
    const { id } = await ctx.params
    await prisma.pujariService.deleteMany({ where: { serviceId: id } }).catch(() => null)
    await prisma.service.delete({ where: { id } })
    await redisDel("cache:services:all").catch(() => null)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[api/services/:id DELETE]", err)
    return NextResponse.json({ success: false, error: "Could not delete service" }, { status: 503 })
  }
}
