import { z } from "zod"
import { NextResponse } from "next/server"

export function parseJson<T>(schema: z.ZodType<T>, body: unknown): { ok: true; data: T } | { ok: false; res: NextResponse } {
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const flat = parsed.error.flatten()
    const msgs = Object.entries(flat.fieldErrors || {}).flatMap(([k, v]) => (Array.isArray(v) ? v : []).map((m) => `${k}: ${String(m)}`))
    const msg = [...(flat.formErrors || []), ...msgs].filter(Boolean).join(". ") || "Invalid request."
    return { ok: false, res: NextResponse.json({ success: false, error: msg }, { status: 400 }) }
  }
  return { ok: true, data: parsed.data }
}

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).optional(),
  cursor: z.string().optional(),
  before: z.string().optional(),
})

export function pageLimit(v: string | null, def = 50, max = 200) {
  const n = parseInt(v || "", 10)
  return Math.min(Math.max(Number.isFinite(n) ? n : def, 1), max)
}
