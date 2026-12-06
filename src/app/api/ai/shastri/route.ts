import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { matchAvailablePujaris } from "@/lib/pujari-registry"
import { computeMuhurtham } from "@/lib/muhurtham"

const schema = z.object({
  message: z.string().min(1).max(1000),
  context: z.object({
    city: z.string().optional(),
    language: z.string().optional(),
    budget: z.number().optional(),
  }).optional(),
})

function reply(message: string, ctx?: { city?: string; language?: string; budget?: number }) {
  const m = message.toLowerCase()
  const city = ctx?.city

  if (m.includes("muhur") || m.includes("auspicious") || m.includes("best time")) {
    const event = m.includes("griha") ? "griha pravesh" : m.includes("satyanarayan") ? "satyanarayan" : m.includes("ganesh") ? "ganesh puja" : "ganesh puja"
    const from = new Date()
    const to = new Date(Date.now() + 7 * 86400000)
    const slots = computeMuhurtham({ location: city || "Mumbai", event, dateFrom: from.toISOString().slice(0, 10), dateTo: to.toISOString().slice(0, 10) }).slice(0, 3)
    return { intent: "muhurtham", text: `Best muhurtham suggestions for ${event}${city ? ` in ${city}` : ""}: ` + slots.map((s) => `${s.date} ${s.time} (score ${s.score})`).join("; "), slots }
  }

  const service = m.includes("ganesh") ? "Ganesh Puja" : m.includes("lakshmi") ? "Lakshmi Puja" : m.includes("satyanarayan") ? "Satyanarayan Katha" : m.includes("griha") ? "Griha Pravesh" : undefined
  if (m.includes("book") || m.includes("recommend") || m.includes("pujari") || service) {
    const matches = matchAvailablePujaris(service, { city, language: ctx?.language, maxBudget: ctx?.budget, instantOnly: m.includes("now") || m.includes("urgent") || m.includes("emergency") })
    if (matches.length === 0) {
      return { intent: "recommendation", text: `I couldn't find an available pujari right now${service ? ` for ${service}` : ""}${city ? ` in ${city}` : ""}. Try changing date/city/budget or request a custom quote.`, matches: [] }
    }
    return { intent: "recommendation", text: `Recommended pujari${matches.length > 1 ? "s" : ""}${service ? ` for ${service}` : ""}: ` + matches.map((p) => `${p.name} (★${p.rating}, ${p.distance}, ${p.pricingMode === "FIXED" ? `₹${p.fixedPrice}` : `₹${p.minPrice}-₹${p.maxPrice}`})`).join("; "), matches }
  }

  if (m.includes("refund") || m.includes("cancel") || m.includes("reschedule")) {
    return { intent: "support", text: "You can manage bookings from Dashboard > Bookings: track status, reschedule, cancel, or request a refund. For payment issues, raise a Support ticket from Dashboard > Support." }
  }

  return { intent: "general", text: "I can help you choose a puja, find an available pujari, suggest muhurtham, or guide booking/refund steps. Tell me the ceremony, city, date, and budget." }
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.flatten() }, { status: 400 })
  const result = reply(parsed.data.message, parsed.data.context)
  return NextResponse.json({ success: true, ...result })
}
