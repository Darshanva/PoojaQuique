"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Users, Calendar, Shield, Star, Loader2, Search, Edit, Trash, CheckCircle, AlertCircle, Clock, BarChart2 } from "lucide-react"

export { AdminPujaris as Pujaris }
export function AdminPujaris() {
  const [pujaris, setPujaris] = React.useState<Array<{
    id: string
    name: string
    email: string
    phone: string
    rating: number
    trustScore: number
    status: "active" | "verified" | "suspended" | "pending"
    totalBookings: number
    totalEarnings: number
    joinDate: string
  }>>([
    { id: "1", name: "Pandit Ravi Sharma", email: "ravi@pujaquick.com", phone: "+91 98765 12345", rating: 4.9, trustScore: 96, status: "verified", totalBookings: 142, totalEarnings: 85000, joinDate: "2025-01-15" },
    { id: "2", name: "Priya Singh", email: "priya@pujaquick.com", phone: "+91 98765 65432", rating: 4.8, trustScore: 94, status: "verified", totalBookings: 98, totalEarnings: 52000, joinDate: "2025-03-20" },
    { id: "3", name: "Vikram Patel", email: "vikram@pujaquick.com", phone: "+91 98765 98765", rating: 4.7, trustScore: 92, status: "verified", totalBookings: 76, totalEarnings: 38000, joinDate: "2025-05-10" },
    { id: "4", name: "New Pujari", email: "newpujari@pujaquick.com", phone: "+91 98765 55555", rating: 0, trustScore: 0, status: "pending", totalBookings: 0, totalEarnings: 0, joinDate: "2026-11-20" },
  ])

  const [isLoading, setIsLoading] = React.useState(false)

  const toggleStatus = (id: string) => {
    setPujaris(prev => prev.map(p => p.id === id ? { ...p, status: p.status === "verified" ? "suspended" : "verified" } : p))
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-xl font-bold">Pujaris</h3>
          <Button variant="outline" size="sm">
            <Search className="size-4 mr-2" /> Search
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table w-full rounded-xl border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="font-medium text-left text-sm text-muted-foreground">Name</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Email</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Phone</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Rating</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Trust Score</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Status</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Bookings & Earnings</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pujaris.map((p) => (
                <tr key={p.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{p.name}</td>
                  <td className="text-sm text-muted-foreground">{p.email}</td>
                  <td className="text-sm">{p.phone}</td>
                  <td>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={cn("size-3 fill-warning text-warning", p.rating >= i ? "fill-warning" : "fill-border")}
                        />
                      ))}
                      <span className="text-xs font-medium">{p.rating}+</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-primary/10 text-primary rounded px-2 py-1">{p.trustScore}%</span>
                      <BarChart2 className="size-3 text-primary" />
                    </div>
                  </td>
                  <td>
                    <span
                      className={cn("px-2 py-1 rounded text-xs font-medium", p.status === "verified" ? "bg-success/10 text-success" : p.status === "active" ? "bg-secondary/10 text-secondary" : p.status === "suspended" ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning")}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <div className="text-right">
                      <p className="font-medium">₹{p.totalEarnings.toLocaleString("en-IN")}</p>
                      <p className="text-xs text-muted-foreground">{p.totalBookings} bookings</p>
                    </div>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleStatus(p.id)}
                        className={cn(p.status === "verified" ? "text-danger" : p.status === "active" ? "text-success" : p.status === "suspended" ? "text-danger" : "text-warning")}
                        >
                        {p.status === "verified" ? <CheckCircle className="size-3" /> : p.status === "active" ? <CheckCircle className="size-3" /> : p.status === "suspended" ? <AlertCircle className="size-3" /> : <Clock className="size-3" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => alert("Edit pujari opened")}
                      >
                        <Edit className="size-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => alert("Delete pujari")}
                      >
                        <Trash className="size-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pujaris.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">
            <Shield className="size-6 mb-3 opacity-50" />
            <p>No pujaris found</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}