"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useBookingsStore, type BookingStatus, type Booking } from "@/lib/bookings-store"
import { toast } from "@/lib/toast-store"
import { Calendar, Clock, MapPin, User, X, RotateCcw, IndianRupee, MessageSquare, Star } from "lucide-react"

const STATUS_STYLES: Record<BookingStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning/10 text-warning" },
  accepted: { label: "Accepted", className: "bg-primary/10 text-primary" },
  ongoing: { label: "Ongoing", className: "bg-secondary/10 text-secondary" },
  completed: { label: "Completed", className: "bg-success/10 text-success" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground" },
}

const TRACK_STEPS: BookingStatus[] = ["pending", "accepted", "ongoing", "completed"]

function statusIndex(status: BookingStatus) {
  const i = TRACK_STEPS.indexOf(status)
  return i === -1 ? 0 : i
}

export function Bookings({ embedded = false }: { embedded?: boolean } = {}) {
  const router = useRouter()
  const bookings = useBookingsStore((state) => state.bookings)
  const cancelBooking = useBookingsStore((state) => state.cancelBooking)
  const rescheduleBooking = useBookingsStore((state) => state.rescheduleBooking)
  const requestRefund = useBookingsStore((state) => state.requestRefund)
  const [selected, setSelected] = React.useState<Booking | null>(null)
  const [rescheduleId, setRescheduleId] = React.useState<string | null>(null)
  const [newDate, setNewDate] = React.useState("")
  const [newTime, setNewTime] = React.useState("")

  const openReschedule = (b: Booking) => {
    setRescheduleId(b.id)
    setNewDate(b.date)
    setNewTime(b.time || "")
    setSelected(b)
  }

  const submitReschedule = () => {
    if (!rescheduleId || !newDate) { toast.error("Please choose a new date for the booking."); return }
    rescheduleBooking(rescheduleId, newDate, newTime || undefined)
    toast.success(`Booking rescheduled to ${newDate}${newTime ? ` at ${newTime}` : ""}.`)
    setRescheduleId(null)
    setSelected(null)
  }

  const handleCancel = (b: Booking) => {
    if (!confirm(`Cancel ${b.ceremony}?`)) return
    cancelBooking(b.id)
    toast.info(`${b.ceremony} has been cancelled.`)
    if (selected?.id === b.id) setSelected({ ...b, status: "cancelled" })
  }

  const handleRefund = (b: Booking) => {
    requestRefund(b.id)
    toast.success("Refund requested. Your request has been submitted for review.")
    setSelected((s) => s && s.id === b.id ? { ...s, refundRequested: true } : s)
  }

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-soft", !embedded && "mb-8")}>
      <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", embedded ? "mb-3" : "mb-4")}>
        <div className="min-w-0">
          {!embedded && <h3 className="font-heading text-xl font-bold">My Bookings</h3>}
          <p className="text-xs text-muted-foreground">{bookings.length} total bookings</p>
        </div>
        <Button variant="outline" size="sm" className="w-full shrink-0 justify-center sm:w-auto" onClick={() => router.push("/search")}>Book another</Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4">
        <ul className="space-y-3">
          {bookings.length === 0 ? (
            <li className="p-8 text-center text-muted-foreground rounded-xl border border-dashed border-border">
              No bookings yet — book a ceremony to see it here.
              <div className="mt-4"><Button size="sm" onClick={() => router.push("/search")}>Find a service</Button></div>
            </li>
          ) : (
            bookings.map((booking) => {
              const statusStyle = STATUS_STYLES[booking.status] ?? STATUS_STYLES.pending
              const isCancellable = booking.status === "pending" || booking.status === "accepted"
              const isActive = selected?.id === booking.id
              return (
                <li key={booking.id} className={`rounded-xl border bg-canvas/60 p-4 transition-colors ${isActive ? "border-primary" : "border-border"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <button className="text-left min-w-0 flex-1" onClick={() => { setSelected(booking); setRescheduleId(null) }}>
                      <p className="font-medium text-foreground">{booking.ceremony}</p>
                      <p className="text-sm text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 mt-1">
                        <span className="inline-flex items-center gap-1"><User className="size-3.5" />{booking.pujari}</span>
                        <span className="inline-flex items-center gap-1"><Calendar className="size-3.5" />{booking.date}</span>
                        {booking.time && <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{booking.time}</span>}
                      </p>
                    </button>
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle.className}`}>{statusStyle.label}</span>
                      <p className="font-semibold text-foreground">₹{booking.amount.toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Button variant="outline" size="sm" onClick={() => { setSelected(booking); setRescheduleId(null) }}>Track / Details</Button>
                    {isCancellable && <Button variant="outline" size="sm" onClick={() => openReschedule(booking)}><RotateCcw className="size-3.5 mr-1" />Reschedule</Button>}
                    {isCancellable && <Button variant="ghost" size="sm" onClick={() => handleCancel(booking)}><X className="size-3.5 mr-1" />Cancel</Button>}
                    {booking.status === "completed" && !booking.refundRequested && <Button variant="ghost" size="sm" onClick={() => handleRefund(booking)}><IndianRupee className="size-3.5 mr-1" />Request refund</Button>}
                    {booking.status === "cancelled" && !booking.refundRequested && <Button variant="ghost" size="sm" onClick={() => handleRefund(booking)}><IndianRupee className="size-3.5 mr-1" />Request refund</Button>}
                    {booking.pujariUserId ? (
                      <Button variant="ghost" size="sm" onClick={() => router.push(`/dashboard/chat?with=${encodeURIComponent(booking.pujariUserId!)}&name=${encodeURIComponent(booking.pujari)}`)}><MessageSquare className="size-3.5 mr-1" />Message</Button>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => router.push("/search")}><User className="size-3.5 mr-1" />Find pujari</Button>
                    )}
                    {booking.status === "completed" && <Button variant="ghost" size="sm" onClick={() => router.push(`/dashboard/rewards-reviews?bookingId=${encodeURIComponent(booking.id)}`)}><Star className="size-3.5 mr-1" />Review</Button>}
                  </div>
                </li>
              )
            })
          )}
        </ul>

        <div className="rounded-xl border border-border bg-canvas/60 p-4 min-h-[220px]">
          {!selected ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground py-8">
              <Calendar className="size-10 mb-3 opacity-40" />
              <p className="font-medium text-foreground">Booking details</p>
              <p className="text-sm mt-1">Select a booking to track status, reschedule, or manage it.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-heading font-semibold text-foreground">{selected.ceremony}</p>
                  <p className="text-sm text-muted-foreground">{selected.pujari}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[selected.status].className}`}>{STATUS_STYLES[selected.status].label}</span>
              </div>

              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2 text-muted-foreground"><Calendar className="size-4" />{selected.date}{selected.time ? ` · ${selected.time}` : ""}</p>
                {selected.location && <p className="flex items-center gap-2 text-muted-foreground"><MapPin className="size-4" />{selected.location}</p>}
                <p className="flex items-center gap-2 text-muted-foreground"><IndianRupee className="size-4" />₹{selected.amount.toLocaleString("en-IN")}</p>
                {!selected.pujariUserId && <p className="rounded-lg bg-primary/5 px-3 py-2 text-xs font-medium text-primary">No pujari assigned yet — we’ll assign one soon, or pick a pujari now from Find pujari below.</p>}
                {selected.refundRequested && <p className="text-warning text-xs font-medium">Refund requested — under review.</p>}
                {selected.rescheduledFrom && <p className="text-xs text-muted-foreground">Rescheduled from {selected.rescheduledFrom}.</p>}
              </div>

              <div>
                <p className="text-xs font-medium text-foreground mb-2">Tracking</p>
                <div className="flex items-center gap-1">
                  {TRACK_STEPS.map((step, i) => {
                    const active = selected.status !== "cancelled" && i <= statusIndex(selected.status)
                    return (
                      <React.Fragment key={step}>
                        <div className={`h-2.5 flex-1 rounded-full ${active ? "bg-primary" : "bg-muted"}`} title={step} />
                      </React.Fragment>
                    )
                  })}
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                  <span>Booked</span><span>Accepted</span><span>Ongoing</span><span>Done</span>
                </div>
                {selected.status === "cancelled" && <p className="text-xs text-muted-foreground mt-2">This booking was cancelled.</p>}
              </div>

              {rescheduleId === selected.id ? (
                <div className="space-y-2 rounded-lg border border-line p-3 bg-surface">
                  <p className="text-sm font-medium text-foreground">Reschedule booking</p>
                  <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
                  <Input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={submitReschedule}>Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setRescheduleId(null)}>Back</Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(selected.status === "pending" || selected.status === "accepted") && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => openReschedule(selected)}>Reschedule</Button>
                      <Button size="sm" variant="ghost" onClick={() => handleCancel(selected)}>Cancel booking</Button>
                    </>
                  )}
                  {(selected.status === "completed" || selected.status === "cancelled") && !selected.refundRequested && (
                    <Button size="sm" variant="outline" onClick={() => handleRefund(selected)}>Request refund</Button>
                  )}
                  {selected.pujariUserId ? (
                    <Button size="sm" variant="ghost" onClick={() => router.push(`/dashboard/chat?with=${encodeURIComponent(selected.pujariUserId!)}&name=${encodeURIComponent(selected.pujari)}`)}>Message pujari</Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => router.push("/search")}><User className="size-3.5 mr-1" />Find pujari</Button>
                  )}
                  {selected.status === "completed" && <Button size="sm" variant="ghost" onClick={() => router.push(`/dashboard/rewards-reviews?bookingId=${encodeURIComponent(selected.id)}`)}><Star className="size-3.5 mr-1" />Review</Button>}
                  <Button size="sm" variant="outline" onClick={() => window.open(`/api/bookings/invoice?id=${encodeURIComponent(selected.id)}`, "_blank", "noopener")}>Invoice</Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
