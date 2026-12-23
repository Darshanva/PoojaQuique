import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getSessionUser } from "@/lib/auth-session"
import { redisDel } from "@/lib/redis"

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

const bodySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(120),
  description: z.string().max(2000).optional(),
  pricingMode: z.enum(["FIXED", "RANGE", "QUOTE"]).default("FIXED"),
  fixedPrice: z.number().int().nonnegative().optional(),
  minPrice: z.number().int().nonnegative().optional(),
  maxPrice: z.number().int().nonnegative().optional(),
  durationMin: z.number().int().positive().max(1440).optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().optional(),
})

async function requirePujari() {
  const session = await getSessionUser()
  if (!session) return { error: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }) }
  if (session.role !== "pujari" && session.role !== "admin") {
    return { error: NextResponse.json({ success: false, error: "Pujari account required" }, { status: 403 }) }
  }
  const profile = await prisma.pujari.findUnique({ where: { userId: session.id } })
  if (!profile) return { error: NextResponse.json({ success: false, error: "Pujari profile not found" }, { status: 404 }) }
  return { session, profile }
}

export async function GET() {
  const ctx = await requirePujari()
  if (ctx.error) return ctx.error
  const services = await prisma.pujariService.findMany({
    where: { pujariId: ctx.profile!.id },
    include: { service: { select: { id: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  })
  const counts = await prisma.booking.groupBy({
    by: ["serviceId"],
    where: { pujariId: ctx.profile!.id, serviceId: { not: null } },
    _count: { _all: true },
  }).catch(() => [] as Array<{ serviceId: string | null; _count: { _all: number } }>)
  const countMap = new Map(counts.map((c) => [c.serviceId, c._count._all]))
  const withCounts = services.map((s) => ({ ...s, bookings: s.serviceId ? (countMap.get(s.serviceId) || 0) : 0 }))
  return NextResponse.json({ success: true, services: withCounts, ratingAvg: ctx.profile!.ratingAvg })
}

export async function POST(req: NextRequest) {
  const ctx = await requirePujari()
  if (ctx.error) return ctx.error
  const body = await req.json().catch(() => ({}))
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    const flat = parsed.error.flatten()
    const msgs = Object.entries(flat.fieldErrors || {}).flatMap(([k, v]) => (Array.isArray(v) ? v : []).map((m) => `${k}: ${String(m)}`))
    return NextResponse.json({ success: false, error: [...flat.formErrors, ...msgs].join(". ") || "Invalid service details." }, { status: 400 })
  }
  const d = parsed.data
  const basePrice = d.pricingMode === "FIXED" ? (d.fixedPrice ?? 0) : (d.minPrice ?? 0)
  if (basePrice < 0) return NextResponse.json({ success: false, error: "Price required." }, { status: 400 })

  // Ensure a catalog Service row exists so customers can book/search this offering
  const slug = slugify(d.name)
  let service = await prisma.service.findUnique({ where: { slug } }).catch(() => null)
  if (!service) {
    service = await prisma.service.create({
      data: { slug, name: d.name, description: d.description || null, durationMin: d.durationMin ?? 90, basePrice, imageUrl: d.imageUrl || null },
    })
  }

  const row = await prisma.pujariService.create({
    data: {
      pujariId: ctx.profile!.id,
      serviceId: service.id,
      name: d.name,
      description: d.description || null,
      pricingMode: d.pricingMode,
      fixedPrice: d.pricingMode === "FIXED" ? (d.fixedPrice ?? null) : null,
      minPrice: d.pricingMode === "RANGE" || d.pricingMode === "QUOTE" ? (d.minPrice ?? null) : null,
      maxPrice: d.pricingMode === "RANGE" || d.pricingMode === "QUOTE" ? (d.maxPrice ?? null) : null,
      durationMin: d.durationMin ?? 90,
      imageUrl: d.imageUrl || null,
      isActive: d.isActive ?? true,
    },
    include: { service: { select: { id: true, slug: true } } },
  })
  await redisDel("cache:services:all").catch(() => null)
  return NextResponse.json({ success: true, service: row }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePujari()
  if (ctx.error) return ctx.error
  const body = await req.json().catch(() => ({})) as Record<string, unknown>
  const id = typeof body.id === "string" ? body.id : ""
  if (!id) return NextResponse.json({ success: false, error: "Service id required." }, { status: 400 })
  const existing = await prisma.pujariService.findFirst({ where: { id, pujariId: ctx.profile!.id } })
  if (!existing) return NextResponse.json({ success: false, error: "Service not found" }, { status: 404 })

  // Toggle-only fast path
  if (Object.keys(body).every((k) => k === "id" || k === "isActive") && typeof body.isActive === "boolean") {
    const updated = await prisma.pujariService.update({
      where: { id },
      data: { isActive: body.isActive },
      include: { service: { select: { id: true, slug: true } } },
    })
    await redisDel("cache:services:all").catch(() => null)
    await redisDel("cache:services:all").catch(() => null)
  return NextResponse.json({ success: true, service: updated })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    const flat = parsed.error.flatten()
    const msgs = Object.entries(flat.fieldErrors || {}).flatMap(([k, v]) => (Array.isArray(v) ? v : []).map((m) => `${k}: ${String(m)}`))
    return NextResponse.json({ success: false, error: [...flat.formErrors, ...msgs].join(". ") || "Invalid service details." }, { status: 400 })
  }
  const d = parsed.data
  const updated = await prisma.pujariService.update({
    where: { id },
    data: {
      name: d.name,
      description: d.description || null,
      pricingMode: d.pricingMode,
      fixedPrice: d.pricingMode === "FIXED" ? (d.fixedPrice ?? null) : null,
      minPrice: d.pricingMode !== "FIXED" ? (d.minPrice ?? null) : null,
      maxPrice: d.pricingMode !== "FIXED" ? (d.maxPrice ?? null) : null,
      durationMin: d.durationMin ?? existing.durationMin,
      imageUrl: d.imageUrl || null,
      isActive: d.isActive ?? existing.isActive,
    },
    include: { service: { select: { id: true, slug: true } } },
  })
  if (existing.serviceId) {
    const basePrice = d.pricingMode === "FIXED" ? (d.fixedPrice ?? 0) : (d.minPrice ?? 0)
    await prisma.service.update({ where: { id: existing.serviceId }, data: { name: d.name, description: d.description || null, durationMin: d.durationMin ?? existing.durationMin, basePrice, imageUrl: d.imageUrl || null } }).catch(() => null)
  }
  await redisDel("cache:services:all").catch(() => null)
  return NextResponse.json({ success: true, service: updated })
}

export async function DELETE(req: NextRequest) {
  const ctx = await requirePujari()
  if (ctx.error) return ctx.error
  const body = await req.json().catch(() => ({})) as { id?: string }
  if (!body.id) return NextResponse.json({ success: false, error: "Service id required." }, { status: 400 })
  const existing = await prisma.pujariService.findFirst({ where: { id: body.id, pujariId: ctx.profile!.id } })
  if (!existing) return NextResponse.json({ success: false, error: "Service not found" }, { status: 404 })
  await prisma.pujariService.delete({ where: { id: body.id } })
  await redisDel("cache:services:all").catch(() => null)
  return NextResponse.json({ success: true })
}
