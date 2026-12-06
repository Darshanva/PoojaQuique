export interface MuhurthamInput {
  location: string
  event: string
  dateFrom: string // YYYY-MM-DD
  dateTo: string   // YYYY-MM-DD
}

export interface MuhurthamSlot {
  date: string
  time: string
  score: number
  reason: string
  recommendedPujariTypes: string[]
}

const EVENT_RULES: Record<string, { preferredDays: number[]; times: string[]; pujari: string[]; note: string }> = {
  "griha pravesh": { preferredDays: [1, 2, 4, 5], times: ["06:30", "07:45", "09:15"], pujari: ["Vastu", "Griha Pravesh specialist"], note: "Morning shubh muhurtham preferred for house entry." },
  "satyanarayan": { preferredDays: [1, 4, 5], times: ["07:00", "10:30", "17:30"], pujari: ["Satyanarayan Katha expert"], note: "Purnima/Thursday evenings are traditionally auspicious." },
  "ganesh puja": { preferredDays: [2, 3, 4], times: ["08:00", "10:00", "16:00"], pujari: ["Ganesh Puja specialist"], note: "Avoid Rahu Kalam; morning slots are preferred." },
  "wedding": { preferredDays: [1, 3, 4, 5], times: ["06:00", "08:30", "11:00"], pujari: ["Vivah Sanskar expert"], note: "Select lagna-based slot with family priest confirmation." },
  "namkaran": { preferredDays: [1, 2, 3, 4, 5], times: ["09:00", "11:00"], pujari: ["Sanskar specialist"], note: "Choose a calm morning slot after consulting family tradition." },
}

function daysBetween(from: Date, to: Date) {
  const out: Date[] = []
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()))
  const end = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate()))
  for (let i = 0; i < 60 && d <= end; i++) {
    out.push(new Date(d))
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return out
}

export function computeMuhurtham(input: MuhurthamInput): MuhurthamSlot[] {
  const from = new Date(input.dateFrom + "T00:00:00Z")
  const to = new Date(input.dateTo + "T00:00:00Z")
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to < from) return []

  const key = input.event.trim().toLowerCase()
  const rule = EVENT_RULES[key] || Object.entries(EVENT_RULES).find(([k]) => key.includes(k))?.[1] || {
    preferredDays: [1, 2, 3, 4, 5],
    times: ["07:30", "10:00", "17:00"],
    pujari: ["Experienced Vedic pujari"],
    note: "General auspicious morning/evening slots selected.",
  }

  const slots: MuhurthamSlot[] = []
  for (const day of daysBetween(from, to)) {
    const dow = day.getUTCDay() // 0 Sun
    const preferred = rule.preferredDays.includes(dow)
    const penalty = dow === 0 ? 15 : dow === 6 ? 8 : 0
    for (let i = 0; i < rule.times.length; i++) {
      const time = rule.times[i]
      const score = Math.max(40, Math.min(99, (preferred ? 92 : 74) - penalty - i * 3))
      slots.push({
        date: day.toISOString().slice(0, 10),
        time,
        score,
        reason: `${rule.note} ${preferred ? "Preferred weekday." : "Available day."}`.trim(),
        recommendedPujariTypes: rule.pujari,
      })
    }
  }
  return slots.sort((a, b) => b.score - a.score || a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).slice(0, 8)
}
