"use client"

import * as React from "react"
import { ShieldAlert } from "lucide-react"

interface FraudSignal {
  id: string
  user: string
  flag: string
  score: number
  status: "review" | "cleared" | "dismissed"
}

const INITIAL: FraudSignal[] = [
  { id: "f1", user: "raj.patel@mail.com", flag: "Rapid booking pattern", score: 82, status: "review" },
]

export function Fraud() {
  const [signals, setSignals] = React.useState<FraudSignal[]>(INITIAL)

  const dismiss = (id: string) => {
    setSignals((prev) => prev.map((s) => (s.id === id ? { ...s, status: "dismissed" } : s)))
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Fraud Monitoring</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Real-time fraud signal review.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card shadow-soft divide-y divide-line">
        {signals.map((s) => (
          <div key={s.id} className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger grid place-items-center">
                <ShieldAlert className="size-5" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-foreground">{s.flag}</p>
                <p className="text-[12px] text-muted-foreground">{s.user} · risk score {s.score}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`pill ${s.status === "review" ? "bg-danger/10 text-danger" : "bg-muted text-muted-foreground"}`}>
                {s.status}
              </span>
              {s.status === "review" && (
                <button
                  onClick={() => dismiss(s.id)}
                  className="h-9 px-4 rounded-xl border border-line text-[12px] font-semibold"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
