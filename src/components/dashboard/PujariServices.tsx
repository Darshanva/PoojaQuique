/* eslint-disable @next/next/no-img-element */
"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Plus, Pencil, Trash2, Save, X, ImageIcon } from "lucide-react"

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

const STORAGE_KEY = "pujaquick_pujari_services"

const seed: PujariService[] = [
  { id: "s1", name: "Satyanarayan Puja", price: 3500, priceType: "fixed", duration: "3 hrs", description: "Satyanarayan katha and puja for prosperity and well-being.", image: "https://images.unsplash.com/photo-1604601638406-edc29b54b632?auto=format&fit=crop&w=800&q=80", bookings: 42, rating: 4.9, on: true },
  { id: "s2", name: "Lakshmi Puja", price: 2800, priceType: "range", minPrice: 2500, maxPrice: 5000, duration: "2 hrs", description: "Lakshmi puja for wealth and abundance.", image: "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=800&q=80", bookings: 31, rating: 4.8, on: true },
  { id: "s3", name: "Griha Pravesh", price: 4200, priceType: "fixed", duration: "3 hrs", description: "Housewarming ceremony for a new home.", image: "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=800&q=80", bookings: 18, rating: 4.9, on: true },
  { id: "s4", name: "Navgraha Shanti", price: 5500, priceType: "fixed", duration: "3 hrs", description: "Planetary peace puja to reduce doshas.", image: "https://images.unsplash.com/photo-1532968961962-8a0cb3a2d4f5?auto=format&fit=crop&w=800&q=80", bookings: 9, rating: 4.7, on: false },
]

function load(): PujariService[] {
  if (typeof window === "undefined") return seed
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : seed
  } catch { return seed }
}

function persist(items: PujariService[]) {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch {}
}

const emptyForm = { name: "", price: "", minPrice: "", maxPrice: "", priceType: "fixed" as "fixed" | "range", duration: "", description: "", image: "", on: true }

export function PujariServices() {
  const [services, setServices] = React.useState<PujariService[]>(() => load())
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [showForm, setShowForm] = React.useState(false)
  const [form, setForm] = React.useState(emptyForm)
  const [notice, setNotice] = React.useState<string | null>(null)

  const saveAll = (next: PujariService[]) => { setServices(next); persist(next) }
  const flash = (msg: string) => { setNotice(msg); window.setTimeout(() => setNotice(null), 2500) }

  const resetForm = () => { setForm(emptyForm); setEditingId(null); setShowForm(false) }

  const startAdd = () => { resetForm(); setShowForm(true) }
  const startEdit = (s: PujariService) => {
    setEditingId(s.id)
    setForm({ name: s.name, price: String(s.price), minPrice: s.minPrice ? String(s.minPrice) : "", maxPrice: s.maxPrice ? String(s.maxPrice) : "", priceType: s.priceType || "fixed", duration: s.duration, description: s.description, image: s.image, on: s.on })
    setShowForm(true)
  }

  const submit = () => {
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
    const resolvedPrice = form.priceType === "fixed" ? price : (minPrice as number)
    if (editingId) {
      saveAll(services.map((s) => s.id === editingId ? { ...s, name, price: resolvedPrice, minPrice, maxPrice, priceType: form.priceType, duration: form.duration.trim() || s.duration, description: form.description.trim(), image: form.image.trim(), on: form.on } : s))
      flash("Service updated.")
    } else {
      const item: PujariService = { id: `s_${Date.now()}`, name, price: resolvedPrice, minPrice, maxPrice, priceType: form.priceType, duration: form.duration.trim() || "2 hrs", description: form.description.trim(), image: form.image.trim(), bookings: 0, rating: 5.0, on: form.on }
      saveAll([item, ...services])
      flash("Service added.")
    }
    resetForm()
  }

  const remove = (id: string) => {
    const s = services.find(x => x.id === id)
    if (!s) return
    if (!window.confirm(`Delete "${s.name}"?`)) return
    saveAll(services.filter((x) => x.id !== id))
    flash("Service deleted.")
  }

  const toggle = (id: string) => saveAll(services.map((s) => s.id === id ? { ...s, on: !s.on } : s))

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Service Management</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Add, edit, price, and control the services you offer.</p>
        </div>
        <Button onClick={startAdd} className="gap-2"><Plus className="size-4" />Add Service</Button>
      </div>

      {notice && <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">{notice}</div>}

      {showForm && (
        <div className="rounded-2xl border border-line bg-card p-5 mb-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold">{editingId ? "Edit service" : "Add new service"}</h2>
            <button onClick={resetForm} className="p-2 rounded-lg hover:bg-muted"><X className="size-4" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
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
            <Button onClick={submit} className="gap-2"><Save className="size-4" />{editingId ? "Save changes" : "Add service"}</Button>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-card shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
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
                      <button onClick={() => startEdit(s)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground" aria-label={`Edit ${s.name}`}><Pencil className="size-4" /></button>
                      <button onClick={() => remove(s.id)} className="p-2 rounded-lg hover:bg-danger/10 text-muted-foreground hover:text-danger" aria-label={`Delete ${s.name}`}><Trash2 className="size-4" /></button>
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
