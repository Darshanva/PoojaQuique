"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useBookingsStore, type BookingStatus } from "@/lib/bookings-store"

const STATUS_STYLES: Record<BookingStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning/10 text-warning" },
  accepted: { label: "Accepted", className: "bg-primary/10 text-primary" },
  ongoing: { label: "Ongoing", className: "bg-secondary/10 text-secondary" },
  completed: { label: "Completed", className: "bg-success/10 text-success" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground" },
}

export function Bookings() {
  const router = useRouter()
  const bookings = useBookingsStore((state) => state.bookings)
  const cancelBooking = useBookingsStore((state) => state.cancelBooking)

  return (
    <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading text-xl font-bold">My Bookings</h3>
        <Button variant="outline" size="sm" className="w-full sm:w-auto justify-center" onClick={() => { router.push("/dashboard/bookings") }}>View All Bookings</Button>
      </div>

      <p className="text-muted-foreground mb-4">You have {bookings.length} bookings.</p>

      <ul className="space-y-3">
        {bookings.length === 0 ? (
          <li className="p-8 text-center text-muted-foreground rounded-xl border border-dashed border-border">
            No bookings yet — book a ceremony to see it here.
          </li>
        ) : (
          bookings.map((booking) => {
            const statusStyle = STATUS_STYLES[booking.status] ?? STATUS_STYLES.pending
            const isCancellable = booking.status === "pending" || booking.status === "accepted"
            return (
              <li key={booking.id} className="rounded-xl border border-border bg-canvas/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-foreground">{booking.ceremony}</p>
                    <p className="text-sm text-muted-foreground">
                      {booking.pujari} • {booking.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle.className}`}
                    >
                      {statusStyle.label}
                    </span>
                    <p className="font-semibold text-foreground">
                      ₹{booking.amount.toLocaleString("en-IN")}
                    </p>
                    {isCancellable && (
                      <Button variant="ghost" size="sm" onClick={() => cancelBooking(booking.id)}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            )
          })
        )}
      </ul>
    </div>
  )
}
