import { NextRequest, NextResponse } from "next/server"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"
import { z } from "zod"
import { computeMuhurtham } from "@/lib/muhurtham"

const schema = z.object({
  location: z.string().min(2),
  event: z.string().min(2),
  dateFrom: z.string().min(8),
  dateTo: z.string().min(8),
})

export async function POST(req: NextRequest) {
  const originErr = assertSameOrigin(req); if (originErr) return originErr
  const limited = await limitOr429(req, "muhurtham:post", 60, 600); if (limited) return limited
  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
  const slots = computeMuhurtham(parsed.data)
  return NextResponse.json({ success: true, input: parsed.data, slots })
}
