import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { isRedisConfigured, redisGet } from "@/lib/redis"

export const dynamic = "force-dynamic"

export async function GET() {
  const started = Date.now()
  let db = false
  let dbMs: number | null = null
  try {
    const t0 = Date.now()
    await prisma.$queryRaw`SELECT 1`
    dbMs = Date.now() - t0
    db = true
  } catch {
    db = false
  }
  let redis: boolean | null = null
  if (isRedisConfigured()) {
    try {
      await redisGet("health:ping")
      redis = true
    } catch {
      redis = false
    }
  }
  const ok = db
  return NextResponse.json(
    { ok, service: "pujaquick", ts: new Date().toISOString(), checks: { db, dbMs, redis, uptimeMs: Date.now() - started } },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  )
}
