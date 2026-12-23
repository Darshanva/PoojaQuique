import { prisma } from "@/lib/prisma"

export async function auditLog(entry: { actorId?: string | null; actorRole?: string | null; action: string; entity: string; entityId?: string | null; meta?: unknown }) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: entry.actorId || null,
        actorRole: entry.actorRole || null,
        action: entry.action.slice(0, 100),
        entity: entry.entity.slice(0, 100),
        entityId: entry.entityId || null,
        meta: entry.meta === undefined ? undefined : (entry.meta as object),
      },
    })
  } catch (e) {
    console.error("[audit]", e)
  }
}
