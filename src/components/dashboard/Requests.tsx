"use client"
import { useRouter } from "next/navigation"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle, MessageSquare, Search } from "lucide-react"
import { useBookingsStore, type BookingStatus } from "@/lib/bookings-store"

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning/10 text-warning" },
  accepted: { label: "Accepted", className: "bg-primary/10 text-primary" },
  ongoing: { label: "Ongoing", className: "bg-secondary/10 text-secondary" },
  completed: { label: "Completed", className: "bg-success/10 text-success" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground" },
}

export function Requests({ embedded = false }: { embedded?: boolean } = {}) {
  const router = useRouter()
  const bookings = useBookingsStore((state) => state.bookings)
  const updateBookingStatus = useBookingsStore((state) => state.updateBookingStatus)

  const requests = bookings.filter((b) => b.status === "pending" || b.status === "accepted")
  const pendingCount = bookings.filter((b) => b.status === "pending").length
  const acceptedCount = bookings.filter((b) => b.status === "accepted").length

  const handleAccept = (id: string) => {
    updateBookingStatus(id, "accepted")
  }

  const handleReject = (id: string) => {
    updateBookingStatus(id, "cancelled")
  }

  return (
    <div className="animate-in fade-in duration-300">
      <div className={cn("rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-soft", !embedded && "mb-8")}>
        <div className={cn("flex items-center justify-between", embedded ? "mb-3 justify-end" : "mb-6")}>
          {!embedded && <h3 className="font-heading text-xl font-bold">Booking Requests</h3>}
          {!embedded && <Button variant="outline" size="sm" onClick={() => { router.push("/dashboard/pujari/bookings-earnings#booking-requests") }}><Search className="size-4 mr-2" /> View All</Button>}
        </div>

        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <AlertCircle className="size-6 mb-3 opacity-50" />
              <p>No pending requests</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {requests.map((req) => {
                const status: BookingStatus = req.status
                const statusStyle = STATUS_STYLES[status] ?? STATUS_STYLES.pending
                return (
                  <div
                    key={req.id}
                    className={cn("glass p-4 rounded-xl border border-border", status === "pending" ? "border-warning/30" : "border-border")}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">{req.customerName}</p>
                        <p className="text-sm text-muted-foreground">{req.ceremony}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">₹{req.amount.toLocaleString("en-IN")}</p>
                        <p className="text-xs text-muted-foreground">{req.date}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle.className}`}>
                        {statusStyle.label}
                      </span>
                      {status === "pending" && (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => handleAccept(req.id)}>
                            Accept
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleReject(req.id)}>
                            Reject
                          </Button>
                        </>
                      )}
                      {status === "accepted" && <CheckCircle className="size-4 text-success" />}
                      {req.customerId && (
                        <Button variant="ghost" size="sm" onClick={() => router.push(`/dashboard/pujari/chat?with=${encodeURIComponent(req.customerId!)}&name=${encodeURIComponent(req.customerName)}`)}>
                          <MessageSquare className="size-3.5 mr-1" />Message
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {!embedded && <div className="mt-8 pt-6 border-t border-border">
            <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Quick Stats</h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center">
                <p className="font-heading text-2xl font-bold text-warning">{pendingCount}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
              <div className="text-center">
                <p className="font-heading text-2xl font-bold text-primary">{acceptedCount}</p>
                <p className="text-xs text-muted-foreground">Accepted</p>
              </div>
              <div className="text-center">
                <p className="font-heading text-2xl font-bold text-foreground">{bookings.length}</p>
                <p className="text-xs text-muted-foreground">Total Requests</p>
              </div>
            </div>
          </div>}
        </div>
      </div>
    </div>
  )
}
