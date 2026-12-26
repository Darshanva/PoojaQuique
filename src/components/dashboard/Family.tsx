"use client"

import * as React from "react"

export interface FamilyMember {
  id: string
  name: string
  relation: string
  primary?: boolean
  notes?: string
}

export function FamilyProfiles() {
  const [members, setMembers] = React.useState<FamilyMember[]>([])
  const [name, setName] = React.useState("")
  const [relation, setRelation] = React.useState("")
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback(async () => {
    try {
      const res = await fetch("/api/family", { credentials: "include", cache: "no-store" })
      const data = await res.json() as { members?: Array<Record<string, unknown>> }
      setMembers((data.members || []).map((m) => ({ id: String(m.id), name: String(m.name || ""), relation: String(m.relation || "Other") })))
    } finally { setLoading(false) }
  }, [])

  React.useEffect(() => { void load() }, [load])

  const addMember = async () => {
    if (!name.trim()) return
    const res = await fetch("/api/family", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ name: name.trim(), relation: relation.trim() || "Other" }) })
    const data = await res.json().catch(() => null) as { member?: { id?: string } } | null
    const id = data?.member?.id || ("fam_" + Date.now())
    setMembers((prev) => [{ id, name: name.trim(), relation: relation.trim() || "Other" }, ...prev])
    setName(""); setRelation("")
  }

  const remove = async (id: string) => {
    setMembers((prev) => prev.filter((x) => x.id !== id))
    await fetch("/api/family", { method: "DELETE", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id }) }).catch(() => null)
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Family Profiles</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Manage who participates in your pujas.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-4 shadow-soft mb-4 grid sm:grid-cols-[1fr_1fr_auto] gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Member name" className="h-10 px-3 rounded-xl border border-line bg-canvas text-sm" />
        <input value={relation} onChange={(e) => setRelation(e.target.value)} placeholder="Relation (e.g. Mother)" className="h-10 px-3 rounded-xl border border-line bg-canvas text-sm" />
        <button onClick={() => void addMember()} className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-[13px] font-semibold inline-flex items-center gap-2">+ Add member</button>
      </div>

      <div className="space-y-3">
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : members.map((m) => (
          <div key={m.id} className="rounded-2xl border border-line bg-surface p-4 shadow-soft flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary grid place-items-center font-semibold">
                {m.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </div>
              <div>
                <p className="text-[14px] font-semibold text-foreground">{m.name}</p>
                <p className="text-[12px] text-muted-foreground">{m.relation || "Family member"}</p>
              </div>
            </div>
            <button onClick={() => void remove(m.id)} className="text-[12px] text-danger font-semibold" aria-label={"Remove " + m.name}>Remove</button>
          </div>
        ))}
        {!loading && members.length === 0 && <p className="text-sm text-muted-foreground">No family members yet.</p>}
      </div>
    </div>
  )
}
