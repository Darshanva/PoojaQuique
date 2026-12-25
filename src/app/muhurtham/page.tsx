"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BackButton } from "@/components/ui/BackButton"

export default function MuhurthamPage() {
  const [location, setLocation] = React.useState("Mumbai")
  const [event, setEvent] = React.useState("Ganesh Puja")
  const [dateFrom, setDateFrom] = React.useState(new Date().toISOString().slice(0,10))
  const [dateTo, setDateTo] = React.useState(() => new Date(Date.now()+7*86400000).toISOString().slice(0,10))
  const [slots, setSlots] = React.useState<Array<{date:string;time:string;score:number;reason:string}>>([])
  const [loading, setLoading] = React.useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/muhurtham', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ location, event, dateFrom, dateTo }) })
      const data = await res.json() as { slots?: Array<{date:string;time:string;score:number;reason:string}> }
      setSlots(data.slots || [])
    } finally { setLoading(false) }
  }

  return (
    <main className="pq-temple-canvas relative min-h-dvh px-4 pt-16 pb-8">
      <BackButton label="Back" className="absolute top-4 left-4 z-40" />
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-soft">
          <h1 className="font-heading text-2xl font-bold">Muhurtham Finder</h1>
          <p className="text-sm text-muted-foreground mt-1">Find auspicious slots for your ceremony.</p>
          <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="text-sm font-medium">Location</span><Input value={location} onChange={(e)=>setLocation(e.target.value)} className="mt-1.5" /></label>
            <label className="block"><span className="text-sm font-medium">Event</span><Input value={event} onChange={(e)=>setEvent(e.target.value)} className="mt-1.5" /></label>
            <label className="block"><span className="text-sm font-medium">From</span><Input type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} className="mt-1.5" /></label>
            <label className="block"><span className="text-sm font-medium">To</span><Input type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} className="mt-1.5" /></label>
            <div className="sm:col-span-2"><Button type="submit" disabled={loading}>{loading ? "Finding..." : "Find muhurtham"}</Button></div>
          </form>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-soft">
          <h2 className="font-heading text-lg font-semibold mb-4">Recommended slots</h2>
          <div className="space-y-3">
            {slots.length === 0 ? <p className="text-sm text-muted-foreground">No slots yet. Submit the form to see recommendations.</p> : slots.map((s, i) => (
              <div key={i} className="rounded-xl border border-line p-4 bg-canvas/60">
                <div className="flex items-center justify-between gap-3"><p className="font-medium">{s.date} · {s.time}</p><span className="text-sm font-semibold text-primary">Score {s.score}</span></div>
                <p className="text-sm text-muted-foreground mt-1">{s.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
