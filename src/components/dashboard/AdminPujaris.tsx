"use client"
import { useRouter } from "next/navigation"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Shield, Star, Search, Trash, CheckCircle, AlertCircle, Clock, BarChart2, X } from "lucide-react"
import { toast } from "@/lib/toast-store"

export { AdminPujaris as Pujaris }

type Status = "active" | "verified" | "suspended" | "pending"
type Pujari = { id: string; name: string; email: string; phone: string; rating: number; trustScore: number; status: Status; totalBookings: number; totalEarnings: number; joinDate: string; documents?: string[] }

export function AdminPujaris() {
  const router = useRouter()
  const [pujaris, setPujaris] = React.useState<Pujari[]>([])
  const [query, setQuery] = React.useState("")
  const [showSearch, setShowSearch] = React.useState(false)
  const [viewId, setViewId] = React.useState<string | null>(null)
  const [limit, setLimit] = React.useState(50)
  const [hasMore, setHasMore] = React.useState(false)

  const reload = React.useCallback(async (lim = 50) => {
    const res = await fetch(`/api/admin/pujaris?limit=${lim}`, { credentials: "include", cache: "no-store" }).catch(() => null)
    if (!res || !res.ok) return
    const data = await res.json().catch(() => null) as { pujaris?: Pujari[] } | null
    if (Array.isArray(data?.pujaris)) { setPujaris(data.pujaris); setHasMore(data.pujaris.length >= lim) }
  }, [limit])
  React.useEffect(() => { queueMicrotask(() => { void reload() }) }, [reload])
  const persist = (next: Pujari[]) => { setPujaris(next) }
  const filtered = pujaris.filter(p => !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.email.toLowerCase().includes(query.toLowerCase()))

  const toggleStatus = async (id: string) => {
    const current = pujaris.find(p => p.id === id)
    if (!current) return
    const nextVerified = current.status !== "verified"
    const res = await fetch("/api/admin/pujaris", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id, isVerified: nextVerified }) }).catch(() => null)
    if (!res || !res.ok) { toast.error("Could not update pujari verification."); return }
    persist(pujaris.map(p => p.id === id ? { ...p, status: nextVerified ? "verified" as Status : "pending" as Status } : p))
    toast.success(nextVerified ? "Pujari verified." : "Pujari verification removed.")
  }
  const remove = async (id: string) => {
    if (!window.confirm("Remove this pujari profile from the platform?")) return
    const res = await fetch("/api/admin/pujaris?id=" + encodeURIComponent(id), { method: "DELETE", credentials: "include" }).catch(() => null)
    if (!res || !res.ok) { toast.error("Could not remove pujari."); return }
    persist(pujaris.filter(p => p.id !== id))
    toast.success("Pujari removed.")
  }
  const viewed = pujaris.find(p => p.id === viewId)

  return (
    <div     className="animate-in fade-in duration-300">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 mb-8 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h3 className="font-heading text-xl font-bold">Pujaris</h3>
          <Button variant="outline" size="sm" onClick={() => setShowSearch(v => !v)}><Search className="size-4 mr-2" />Search</Button>
        </div>
        {showSearch && <div className="mb-5"><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search pujari by name or email" className="h-10 w-full max-w-md px-3 rounded-xl border border-line bg-surface text-sm" /></div>}

        {viewed && (
          <div className="mb-5 rounded-xl border border-line bg-canvas/60 p-4">
            <div className="flex justify-between items-center mb-2"><h4 className="font-semibold">{viewed.name}</h4><button type="button" aria-label="Close details" onClick={() => setViewId(null)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg p-1 hover:bg-muted"><X className="size-4" /></button></div>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <p className="break-all"><span className="text-muted-foreground">Email: </span>{viewed.email}</p>
              <p className="break-all"><span className="text-muted-foreground">Phone: </span>{viewed.phone}</p>
              <p><span className="text-muted-foreground">Trust score: </span>{viewed.trustScore}%</p>
              <p><span className="text-muted-foreground">Bookings: </span>{viewed.totalBookings}</p>
              <p><span className="text-muted-foreground">Earnings: </span>â‚¹{viewed.totalEarnings.toLocaleString("en-IN")}</p>
              <p><span className="text-muted-foreground">Joined: </span>{viewed.joinDate}</p>
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-sm font-semibold">Submitted documents</p>
              {viewed.documents && viewed.documents.length > 0 ? (
                <ul className="mt-2 space-y-1.5">
                  {viewed.documents.map((doc, i) => (
                    <li key={i} className="min-w-0">
                      <a href={doc} target="_blank" rel="noopener noreferrer" className="break-all text-sm text-primary underline-offset-2 hover:underline">
                        Document {i + 1}: {doc.split("/").pop()?.split("?")[0] || doc}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">No documents submitted yet.</p>
              )}
            </div>
          </div>
        )}

        <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full rounded-xl border border-border">
            <thead><tr className="border-b border-border">
              {["Name", "Email", "Phone", "Rating", "Trust Score", "Status", "Bookings & Earnings", "Actions"].map(h => <th key={h} className="font-medium text-left text-sm text-muted-foreground">{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{p.name}</td>
                  <td className="break-all text-sm text-muted-foreground">{p.email}</td>
                  <td className="text-sm">{p.phone}</td>
                  <td><div className="flex gap-1">{[1,2,3,4,5].map(i => <Star key={i} className={cn("size-3 fill-warning text-warning", p.rating >= i ? "fill-warning" : "fill-border")} />)}<span className="text-xs font-medium">{p.rating}+</span></div></td>
                  <td><span className="text-xs bg-primary/10 text-primary rounded px-2 py-1">{p.trustScore}%</span></td>
                  <td><span className={cn("px-2 py-1 rounded text-xs font-medium", p.status === "verified" ? "bg-success/10 text-success" : p.status === "active" ? "bg-secondary/10 text-secondary" : p.status === "suspended" ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning")}>{p.status}</span></td>
                  <td><div className="text-right"><p className="font-medium">â‚¹{p.totalEarnings.toLocaleString("en-IN")}</p><p className="text-xs text-muted-foreground">{p.totalBookings} bookings</p></div></td>
                  <td><div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => toggleStatus(p.id)} title={p.status === "verified" ? "Suspend" : "Approve"}>{p.status === "pending" ? <Clock className="size-3" /> : p.status === "suspended" ? <AlertCircle className="size-3" /> : <CheckCircle className="size-3" />}</Button>
                    <Button variant="ghost" size="sm" onClick={() => setViewId(p.id)} title="View details"><Shield className="size-3" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => { toast.info(`Opening profile for ${p.name}.`); router.push(`/pujari/${p.id}`) }} title="Open profile"><BarChart2 className="size-3" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => remove(p.id)} title="Remove"><Trash className="size-3" /></Button>
                  </div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-sm text-muted-foreground">No pujaris found.</td></tr>}
            </tbody>
          </table>
        </div>
        {hasMore && <div className="pt-4 flex justify-center"><Button variant="outline" size="sm" onClick={() => { const n = limit + 50; setLimit(n); void reload(n) }}>Load more</Button></div>}
      </div>
    </div>
  )
}
