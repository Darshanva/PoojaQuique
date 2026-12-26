/* eslint-disable @next/next/no-img-element */
"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Plus, Pencil, Trash2, Save, X, ImageIcon } from "lucide-react"
import { emitRealtime } from "@/lib/realtime"
import { cn } from "@/lib/utils"

export interface PujariService {
  id: string
  name: string
  price: number
  minPrice?: number
  maxPrice?: number
  priceType: "fixed" | "range"
  duration: string
  description: string
  image: string
  bookings: number
  rating: number
  on: boolean
}


async function fetchServices(): Promise<{ services: PujariService[]; rating: number }> {
  const res = await fetch('/api/pujari/services', { cache: 'no-store', credentials: 'include' })
  const data = await res.json() as { success?: boolean; services?: Array<Record<string, unknown>>; ratingAvg?: number; error?: string }
  if (!res.ok || !data.success) throw new Error(data.error || 'Could not load your services.')
  const list = Array.isArray(data.services) ? data.services : []
  return {
    rating: Number(data.ratingAvg || 0),
    services: list.map((x) => ({
      id: String(x.id || ''),
      name: String(x.name || ''),
      price: Number(x.fixedPrice ?? x.minPrice ?? 0),
      minPrice: x.minPrice ? Number(x.minPrice) : undefined,
      maxPrice: x.maxPrice ? Number(x.maxPrice) : undefined,
      priceType: String(x.pricingMode || 'FIXED') === 'FIXED' ? 'fixed' as const : 'range' as const,
      duration: String(x.durationMin ? x.durationMin + ' min' : '90 min'),
      description: String(x.description || ''),
      image: String(x.imageUrl || ''),
      bookings: Number(x.bookings || 0),
      rating: Number(data.ratingAvg || 0),
      on: Boolean(x.isActive),
    })),
  }
}

const emptyForm = { name: "", price: "", minPrice: "", maxPrice: "", priceType: "fixed" as "fixed" | "range", duration: "", description: "", image: "", on: true }

export function PujariServices({ embedded = false }: { embedded?: boolean } = {}) {
  const [services, setServices] = React.useState<PujariService[]>([])
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [showForm, setShowForm] = React.useState(false)
  const [form, setForm] = React.useState(emptyForm)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const reload = React.useCallback(async () => {
    setLoading(true); setLoadError(null)
    try {
      const { services: rows } = await fetchServices()
      setServices(rows)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Could not load your services.')
    } finally { setLoading(false) }
  }, [])

  React.useEffect(() => { queueMicrotask(() => { void reload() }) }, [reload])

  const flash = (msg: string) => { setNotice(msg); window.setTimeout(() => setNotice(null), 2500) }

  const resetForm = () => { setForm(emptyForm); setEditingId(null); setShowForm(false) }
  const startAdd = () => { resetForm(); setShowForm(true) }
  const startEdit = (svc: PujariService) => {
    setEditingId(svc.id)
    setForm({ name: svc.name, price: String(svc.price), minPrice: svc.minPrice ? String(svc.minPrice) : "", maxPrice: svc.maxPrice ? String(svc.maxPrice) : "", priceType: svc.priceType || "fixed", duration: svc.duration, description: svc.description, image: svc.image, on: svc.on })
    setShowForm(true)
  }

  const durationToMin = (v: string): number | undefined => {
    const m = v.trim().match(/^(\d+)\s*(min|mins|minute|minutes|hr|hrs|hour|hours)?$/i)
    if (!m) return undefined
    const n = Number(m[1]); const unit = (m[2] || 'min').toLowerCase()
    return unit.startsWith('h') ? n * 60 : n
  }

  const submit = async () => {
    const name = form.name.trim()
    const price = Number(form.price)
    const minPrice = form.minPrice ? Number(form.minPrice) : undefined
    const maxPrice = form.maxPrice ? Number(form.maxPrice) : undefined
    if (!name) { flash("Service name is required."); return }
    if (form.priceType === "fixed") {
      if (!Number.isFinite(price) || price <= 0) { flash("A valid fixed price is required."); return }
    } else {
      if (!minPrice || !maxPrice || minPrice <= 0 || maxPrice < minPrice) { flash("A valid min/max price range is required."); return }
    }
    const payload = {
      ...(editingId ? { id: editingId } : {}),
      name,
      description: form.description.trim() || undefined,
      pricingMode: form.priceType === 'fixed' ? 'FIXED' as const : 'RANGE' as const,
      fixedPrice: form.priceType === 'fixed' ? price : undefined,
      minPrice: form.priceType === 'range' ? minPrice : undefined,
      maxPrice: form.priceType === 'range' ? maxPrice : undefined,
      durationMin: durationToMin(form.duration),
      imageUrl: form.image.trim() || undefined,
      isActive: form.on,
    }
    setSaving(true)
    try {
      const res = await fetch('/api/pujari/services', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => null) as { success?: boolean; error?: string } | null
      if (!res.ok || !data?.success) { flash(data?.error || 'Could not save service. Please try again.'); return }
      emitRealtime("availability:update", { action: editingId ? "service-updated" : "service-added", service: name })
      flash(editingId ? "Service updated." : "Service added.")
      resetForm()
      await reload()
    } catch {
      flash("Could not save service. Please try again.")
    } finally { setSaving(false) }
  }

  const remove = async (id: string) => {
    const svc = services.find(x => x.id === id)
    if (!svc) return
    if (!window.confirm("Delete \"" + svc.name + "\"?")) return
    const res = await fetch('/api/pujari/services', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ id }) }).catch(() => null)
    if (!res || !res.ok) { flash("Could not delete service. Please try again."); return }
    emitRealtime("availability:update", { action: "service-removed", service: svc.name })
    flash("Service deleted.")
    await reload()
  }

  const toggle = async (id: string) => {
    const svc = services.find((x) => x.id === id)
    if (!svc) return
    const next = !svc.on
    setServices((prev) => prev.map((x) => x.id === id ? { ...x, on: next } : x))
    const res = await fetch('/api/pujari/services', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ id, isActive: next }) }).catch(() => null)
    if (!res || !res.ok) {
      setServices((prev) => prev.map((x) => x.id === id ? { ...x, on: svc.on } : x))
      flash("Could not update availability. Please try again.")
      return
    }
    emitRealtime("availability:update", { action: "service-toggled", service: svc.name, isActive: next })
  }

  return (
    <div className={embedded ? "" : "max-w-5xl"}>
      <div className={embedded ? "flex flex-wrap items-center justify-end gap-4 mb-3" : "flex flex-wrap items-center justify-between gap-4 mb-6"}>
        {!embedded && <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Service Management</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Add, edit, price, and control the services you offer.</p>
        </div>}
        <Button onClick={startAdd} className="gap-2"><Plus className="size-4" />Add Service</Button>
      </div>

      {notice && <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">{notice}</div>}

      {showForm && (
        <div className="rounded-2xl border border-line bg-card p-5 mb-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold">{editingId ? "Edit service" : "Add new service"}</h2>
            <button type="button" aria-label="Close form" onClick={resetForm} className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-lg hover:bg-muted"><X className="size-4" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
                          <label className="block">
                <span className="text-[12px] font-semibold text-foreground">Pricing type</span>
                <select value={form.priceType} onChange={(e) => setForm(f => ({ ...f, priceType: e.target.value as "fixed" | "range" }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm">
                  <option value="fixed">Fixed price</option>
                  <option value="range">Price range</option>
                </select>
              </label>
              {form.priceType === "range" && (<>
                <label className="block">
                  <span className="text-[12px] font-semibold text-foreground">Min price (₹)</span>
                  <input type="number" min={0} value={form.minPrice} onChange={(e) => setForm(f => ({ ...f, minPrice: e.target.value }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm" placeholder="2500" />
                </label>
                <label className="block">
                  <span className="text-[12px] font-semibold text-foreground">Max price (₹)</span>
                  <input type="number" min={0} value={form.maxPrice} onChange={(e) => setForm(f => ({ ...f, maxPrice: e.target.value }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm" placeholder="5000" />
                </label>
              </>)}
<label className="block">
              <span className="text-[12px] font-semibold text-foreground">Service name *</span>
              <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm" placeholder="e.g. Ganesh Puja" />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-foreground">Price (₹) *</span>
              <input type="number" min={0} value={form.price} onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm" placeholder="3500" />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-foreground">Duration</span>
              <input value={form.duration} onChange={(e) => setForm(f => ({ ...f, duration: e.target.value }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm" placeholder="2 hrs" />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-foreground">Image URL</span>
              <input value={form.image} onChange={(e) => setForm(f => ({ ...f, image: e.target.value }))} className="mt-1 w-full h-10 px-3 rounded-xl border border-line bg-surface text-sm" placeholder="https://..." />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[12px] font-semibold text-foreground">Description</span>
              <textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} className="mt-1 w-full px-3 py-2 rounded-xl border border-line bg-surface text-sm min-h-[80px]" placeholder="Describe the ritual, what's included..." />
            </label>
            <label className="flex items-center gap-3 text-sm font-medium">
              <input type="checkbox" checked={form.on} onChange={(e) => setForm(f => ({ ...f, on: e.target.checked }))} className="size-4 accent-primary" />
              Available for booking
            </label>
          </div>
          <div className="flex gap-3 mt-5">
            <Button onClick={() => void submit()} disabled={saving} className="gap-2"><Save className="size-4" />{saving ? "Saving..." : editingId ? "Save changes" : "Add service"}</Button>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      {loadError && <div className="mb-4 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">{loadError} <button className="underline font-semibold ml-2" onClick={() => void reload()}>Retry</button></div>}
      {!loading && !loadError && services.length === 0 && <div className="mb-4 rounded-xl border border-line bg-card px-4 py-6 text-sm text-muted-foreground text-center">No services yet. Click Add Service to create your first offering — it will appear in search and booking once active.</div>}
      <div className="rounded-2xl border border-line bg-card shadow-soft overflow-hidden">
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground border-b border-line bg-canvas/60">
                <th className="font-bold px-5 py-3">Service</th>
                <th className="font-bold px-3 py-3">Price</th>
                <th className="font-bold px-3 py-3">Duration</th>
                <th className="font-bold px-3 py-3">Bookings</th>
                <th className="font-bold px-3 py-3">Rating</th>
                <th className="font-bold px-3 py-3">Offering</th>
                <th className="font-bold px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-[13px] divide-y divide-line">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-canvas/60 transition">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden shrink-0 flex items-center justify-center">
                        {s.image ?  <img src={s.image} alt={s.name} className="w-full h-full object-cover" /> : <ImageIcon className="size-4 text-muted-foreground" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{s.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate max-w-[260px]">{s.description || "No description"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 font-medium">₹{s.price.toLocaleString("en-IN")}</td>
                  <td className="px-3 py-3.5">{s.duration}</td>
                  <td className="px-3 py-3.5">{s.bookings}</td>
                  <td className="px-3 py-3.5">{s.rating} ★</td>
                  <td className="px-3 py-3.5">
                    <Switch checked={s.on} onCheckedChange={() => toggle(s.id)} aria-label={`Toggle ${s.name}`} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button onClick={() => startEdit(s)} className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground" aria-label={`Edit ${s.name}`}><Pencil className="size-4" /></button>
                      <button onClick={() => remove(s.id)} className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-lg hover:bg-danger/10 text-muted-foreground hover:text-danger" aria-label={`Delete ${s.name}`}><Trash2 className="size-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
