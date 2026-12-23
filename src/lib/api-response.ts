import { NextResponse } from "next/server"
export function apiError(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, error: message, ...extra }, { status })
}
export function apiOk(data: Record<string, unknown> = {}, status = 200) {
  return NextResponse.json({ success: true, ...data }, { status })
}
export function zodError(error: { flatten?: () => { formErrors?: string[]; fieldErrors?: Record<string, string[] | undefined> } }) {
  const flat = error?.flatten?.()
  const msgs = Object.entries(flat?.fieldErrors || {}).flatMap(([k, v]) => (Array.isArray(v) ? v : []).map((m: unknown) => `${k}: ${String(m)}`))
  const msg = [...(flat?.formErrors || []), ...msgs].filter(Boolean).join(". ") || "Invalid request."
  return apiError(msg, 400)
}
