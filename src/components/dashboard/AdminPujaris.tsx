"use client"
import { useRouter } from "next/navigation"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Shield, Star, Search, Trash, CheckCircle, AlertCircle, Clock, BarChart2, X } from "lucide-react"
import { toast } from "@/lib/toast-store"

export { AdminPujaris as Pujaris }

type Status = "active" | "verified" | "suspended" | "pending"
type Pujari = { id: string; name: string; email: string; phone: string; rating: number; trustScore: number; status: Status; totalBookings: number; totalEarnings: number; joinDate: string }

const SEED: Pujari[] = [
  { id: "1", name: "Pandit Ravi Sharma", email: "ravi@pujaquick.com", phone: "+91 98765 12345", rating: 4.9, trustScore: 96, status: "verified", totalBookings: 142, totalEarnings: 85000, joinDate: "2025-01-15" },
  { id: "2", name: "Priya Singh", email: "priya@pujaquick.com", phone: "+91 98765 65432", rating: 4.8, trustScore: 94, status: "verified", totalBookings: 98, totalEarnings: 52000, joinDate: "2025-03-20" },
  { id: "3", name: "Vikram Patel", email: "vikram@pujaquick.com", phone: "+91 98765 98765", rating: 4.7, trustScore: 92, status: "verified", totalBookings: 76, totalEarnings: 38000, joinDate: "2025-05-10" },
  { id: "4", name: "New Pujari", email: "newpujari@pujaquick.com", phone: "+91 98765 55555", rating: 0, trustScore: 0, status: "pending", totalBookings: 0, totalEarnings: 0, joinDate: "2026-11-20" },
]

const STORAGE_KEY = "pujaquick_admin_pujaris"

function load(): Pujari[] {
  if (typeof window === "undefined") return SEED
  try { const raw = window.localStorage.getItem(STORAGE_KEY); if (raw) { const p = JSON.parse(raw); if (Array.isArray(p)) return p } } catch {}
  return SEED
}

export function AdminPujaris() {
  const router = useRouter()
  const [pujaris, setPujaris] = React.useState<Pujari[]>(() => load())
  const [query, setQuery] = React.useState("")
  const [showSearch, setShowSearch] = React.useState(false)
  const [viewId, setViewId] = React.useState<string | null>(null)

  const persist = (next: Pujari[]) => { setPujaris(next); try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch {} }
  const filtered = pujaris.filter(p => !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.email.toLowerCase().includes(query.toLowerCase()))

  const toggleStatus = (id: string) => {
    const next = pujaris.map(p => p.id === id ? { ...p, status: (p.status === "verified" || p.status === "active" ? "suspended" : "verified") as Status } : p)
    persist(next)
    toast.success("Pujari status updated.")
  }
  const remove = (id: string) => {
    if (!window.confirm("Remove this pujari from the platform?")) return
    persist(pujaris.filter(p => p.id !== id))
    toast.success("Pujari removed.")
  }
  const viewed = pujaris.find(p => p.id === viewId)

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h3 className="font-heading text-xl font-bold">Pujaris</h3>
          <Button variant="outline" size="sm" onClick={() => setShowSearch(v => !v)}><Search className="size-4 mr-2" />Search</Button>
        </div>
        {showSearch && <div className="mb-5"><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search pujari by name or email" className="h-10 w-full max-w-md px-3 rounded-xl border border-line bg-surface text-sm" /></div>}

        {viewed && (
          <div className="mb-5 rounded-xl border border-line bg-canvas/60 p-4">
            <div className="flex justify-between items-center mb-2"><h4 className="font-semibold">{viewed.name}</h4><button onClick={() => setViewId(null)} className="p-1 rounded hover:bg-muted"><X className="size-4" /></button></div>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <p><span className="text-muted-foreground">Email: </span>{viewed.email}</p>
              <p><span className="text-muted-foreground">Phone: </span>{viewed.phone}</p>
              <p><span className="text-muted-foreground">Trust score: </span>{viewed.trustScore}%</p>
              <p><span className="text-muted-foreground">Bookings: </span>{viewed.totalBookings}</p>
              <p><span className="text-muted-foreground">Earnings: </span>₹{viewed.totalEarnings.toLocaleString("en-IN")}</p>
              <p><span className="text-muted-foreground">Joined: </span>{viewed.joinDate}</p>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="data-table w-full rounded-xl border border-border">
            <thead><tr className="border-b border-border">
              {["Name", "Email", "Phone", "Rating", "Trust Score", "Status", "Bookings & Earnings", "Actions"].map(h => <th key={h} className="font-medium text-left text-sm text-muted-foreground">{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{p.name}</td>
                  <td className="text-sm text-muted-foreground">{p.email}</td>
                  <td className="text-sm">{p.phone}</td>
                  <td><div className="flex gap-1">{[1,2,3,4,5].map(i => <Star key={i} className={cn("size-3 fill-warning text-warning", p.rating >= i ? "fill-warning" : "fill-border")} />)}<span className="text-xs font-medium">{p.rating}+</span></div></td>
                  <td><span className="text-xs bg-primary/10 text-primary rounded px-2 py-1">{p.trustScore}%</span></td>
                  <td><span className={cn("px-2 py-1 rounded text-xs font-medium", p.status === "verified" ? "bg-success/10 text-success" : p.status === "active" ? "bg-secondary/10 text-secondary" : p.status === "suspended" ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning")}>{p.status}</span></td>
                  <td><div className="text-right"><p className="font-medium">₹{p.totalEarnings.toLocaleString("en-IN")}</p><p className="text-xs text-muted-foreground">{p.totalBookings} bookings</p></div></td>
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
      </div>
    </motion.div>
  )
}
