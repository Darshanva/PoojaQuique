"use client"

import * as React from "react"

export interface FamilyMember {
  id: string
  name: string
  relation: string
  primary: boolean
  notes?: string
}

const INITIAL: FamilyMember[] = [
  { id: "f1", name: "Darshan Patel", relation: "Self", primary: true },
  { id: "f2", name: "Sunita Patel", relation: "Mother", primary: false },
  { id: "f3", name: "Raj Patel", relation: "Father", primary: false },
]

export function FamilyProfiles() {
  const [members, setMembers] = React.useState<FamilyMember[]>(INITIAL)

  const addMember = () => {
    setMembers((prev) => [
      ...prev,
      { id: `f${Date.now()}`, name: "New member", relation: "Other", primary: false },
    ])
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Family Profiles</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Manage who participates in your pujas.</p>
        </div>
        <button
          onClick={addMember}
          className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-[13px] font-semibold inline-flex items-center gap-2"
        >
          + Add member
        </button>
      </div>

      <div className="space-y-3">
        {members.map((m) => (
          <div key={m.id} className="rounded-2xl border border-line bg-surface p-4 shadow-soft flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary grid place-items-center font-semibold">
                {m.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </div>
              <div>
                <p className="text-[14px] font-semibold text-foreground">{m.name}</p>
                <p className="text-[12px] text-muted-foreground">{m.relation}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {m.primary && <span className="pill bg-primary/10 text-primary">Primary</span>}
              <button
                onClick={() => setMembers((prev) => prev.filter((x) => x.id !== m.id))}
                className="text-[12px] text-danger font-semibold"
                aria-label={`Remove ${m.name}`}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
