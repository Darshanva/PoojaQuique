"use client"

import * as React from "react"
import { ShieldAlert } from "lucide-react"

interface Dispute {
  id: string
  bookingId: string
  raisedBy: string
  reason: string
  status: "open" | "resolved" | "closed"
  created: string
}

const INITIAL: Dispute[] = [
  { id: "d1", bookingId: "b1", raisedBy: "Customer", reason: "Pujari arrived late", status: "open", created: "2026-12-02" },
]

export function Disputes() {
  const [disputes, setDisputes] = React.useState<Dispute[]>(INITIAL)

  const resolve = (id: string) => {
    setDisputes((prev) => prev.map((d) => (d.id === id ? { ...d, status: "resolved" } : d)))
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Disputes</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Review and resolve booking disputes.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card shadow-soft divide-y divide-line">
        {disputes.map((d) => (
          <div key={d.id} className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning grid place-items-center">
                <ShieldAlert className="size-5" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-foreground">{d.reason}</p>
                <p className="text-[12px] text-muted-foreground">
                  {d.bookingId} · raised by {d.raisedBy} · {d.created}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`pill ${d.status === "open" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>
                {d.status}
              </span>
              {d.status === "open" && (
                <button
                  onClick={() => resolve(d.id)}
                  className="h-9 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-[12px] font-semibold"
                >
                  Resolve
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
