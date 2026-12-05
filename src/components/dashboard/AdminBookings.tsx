"use client"

import * as React from "react"
import { toast } from "@/lib/toast-store"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { CalendarX, CheckCircle, Trash, Clock2 } from "lucide-react"

export { AdminBookings as Bookings }
export function AdminBookings() {
  const [bookings, setBookings] = React.useState<Array<{
    id: string
    userName: string
    pujariName: string
    ceremony: string
    date: string
    amount: number
    status: "pending" | "accepted" | "on_the_way" | "started" | "completed" | "cancelled"
    createdAt: string
  }>>([
    { id: "1", userName: "Rahul Sharma", pujariName: "Pandit Ravi Sharma", ceremony: "Ganesh Puja", date: "2026-11-25", amount: 5200, status: "completed", createdAt: "2026-11-20" },
    { id: "2", userName: "Priya Patel", pujariName: "Priya Singh", ceremony: "Wedding Ceremony", date: "2026-12-10", amount: 15000, status: "on_the_way", createdAt: "2026-12-05" },
    { id: "3", userName: "Amit Singh", pujariName: "Vikram Patel", ceremony: "Housewarming", date: "2026-12-15", amount: 5500, status: "started", createdAt: "2026-12-10" },
    { id: "4", userName: "Sunita Sharma", pujariName: "Pandit Venkatesh", ceremony: "Lakshmi Puja", date: "2026-11-30", amount: 3800, status: "cancelled", createdAt: "2026-11-25" },
    { id: "5", userName: "Karan Patel", pujariName: "Pandit Ravi Sharma", ceremony: "Ganesh Puja", date: "2026-12-20", amount: 5200, status: "pending", createdAt: "2026-12-15" },
    { id: "6", userName: "Pooja Singh", pujariName: "Priya Singh", ceremony: "Mundan Ceremony", date: "2027-01-05", amount: 3100, status: "pending", createdAt: "2026-12-20" },
  ])

  const statuses = [
    { key: "pending", label: "Pending", color: "yellow" },
    { key: "accepted", label: "Accepted", color: "green" },
    { key: "on_the_way", label: "On The Way", color: "blue" },
    { key: "started", label: "Started", color: "purple" },
    { key: "completed", label: "Completed", color: "green" },
    { key: "cancelled", label: "Cancelled", color: "red" },
  ]

  const handleStatusChange = (id: string, newStatus: "pending" | "accepted" | "on_the_way" | "started" | "completed" | "cancelled") => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b))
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
          <h3 className="font-heading text-xl font-bold">All Bookings</h3>
          <Button variant="outline" size="sm" onClick={() => toast.info("Showing all bookings. Review each booking via the actions column.")}><CalendarX className="size-4 mr-2" /> Filter</Button>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table w-full rounded-xl border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="font-medium text-left text-sm text-muted-foreground">Customer</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Pujari</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Ceremony</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Date</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Amount</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Status</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Created</th>
                <th className="font-medium text-left text-sm text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{booking.userName}</td>
                  <td className="font-medium">{booking.pujariName}</td>
                  <td className="text-sm text-muted-foreground">{booking.ceremony}</td>
                  <td>{booking.date}</td>
                  <td className="font-medium">₹{booking.amount.toLocaleString("en-IN")}</td>
                  <td>
                    <span
                      className={cn("px-2 py-1 rounded text-xs font-medium", "bg-primary/10 text-primary")}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="text-sm text-muted-foreground">{booking.createdAt}</td>
                  <td>
                    <div className="flex gap-2">
                      {["pending", "accepted", "on_the_way", "started"].includes(booking.status) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, "completed")}
                        >
                          <CheckCircle className="size-3" /> Complete
                        </Button>
                      )}
                      {booking.status !== "cancelled" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, "cancelled")}
                        >
                          <Trash className="size-3" /> Cancel
                        </Button>
                      )}
                      {booking.status !== "pending" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, "pending")}
                        >
                          <Clock2 className="size-3" /> Reset
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 pt-6 border-t border-border">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Status Distribution</h4>
          <div className="grid grid-cols-6 gap-2">
            {statuses.map((s) => (
              <div key={s.key} className="flex items-center gap-2">
                <span
                  className={cn("px-2 py-1 rounded text-xs font-medium", "bg-primary/10 text-primary")}
                >
                  {s.label}
                </span>
                <span className="text-xs font-medium">{bookings.filter(b => b.status === s.key).length}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}