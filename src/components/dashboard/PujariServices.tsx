"use client"

import * as React from "react"
import { Switch } from "@/components/ui/switch"

export interface PujariService {
  id: string
  name: string
  price: number
  bookings: number
  rating: number
  on: boolean
}

export function PujariServices() {
  const [services, setServices] = React.useState<PujariService[]>([
    { id: "s1", name: "Satyanarayan Puja", price: 3500, bookings: 42, rating: 4.9, on: true },
    { id: "s2", name: "Lakshmi Puja", price: 2800, bookings: 31, rating: 4.8, on: true },
    { id: "s3", name: "Griha Pravesh", price: 4200, bookings: 18, rating: 4.9, on: true },
    { id: "s4", name: "Navgraha Shanti", price: 5500, bookings: 9, rating: 4.7, on: false },
  ])

  const toggleService = (id: string) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, on: !s.on } : s)))
  }

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Service Management</h1>
          <p className="text-[13px] text-muted-foreground mt-1">Control what you offer and at what price.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground border-b border-line bg-canvas/60">
                <th className="font-bold px-5 py-3">Service</th>
                <th className="font-bold px-3 py-3">Price</th>
                <th className="font-bold px-3 py-3">Bookings</th>
                <th className="font-bold px-3 py-3">Rating</th>
                <th className="font-bold px-5 py-3 text-right">Offering</th>
              </tr>
            </thead>
            <tbody className="text-[13px] divide-y divide-line">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-canvas/60 transition">
                  <td className="px-5 py-3.5 font-semibold text-foreground">{s.name}</td>
                  <td className="px-3 py-3.5">₹{s.price.toLocaleString("en-IN")}</td>
                  <td className="px-3 py-3.5">{s.bookings}</td>
                  <td className="px-3 py-3.5">{s.rating} ★</td>
                  <td className="px-5 py-3.5 text-right">
                    <Switch
                      checked={s.on}
                      onCheckedChange={() => toggleService(s.id)}
                      aria-label={`Toggle ${s.name}`}
                    />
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
