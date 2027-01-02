import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [
      { emit: "event", level: "query" },
      { emit: "stdout", level: "error" },
      ...(process.env.NODE_ENV === "development" ? [{ emit: "stdout" as const, level: "warn" as const }] : []),
    ],
  })

// Slow-query signal (warn only above 1s so logs stay useful, not noisy).
prisma.$on("query" as never, (e: unknown) => {
  const q = e as { query?: string; duration?: number }
  if (typeof q?.duration === "number" && q.duration > 1000) {
    console.warn(`[prisma slow-query ${q.duration}ms] ${String(q.query ?? "").slice(0, 200)}`)
  }
})

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}

export default prisma
