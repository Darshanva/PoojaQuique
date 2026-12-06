"use client"

import * as React from "react"
import { ShieldAlert, IndianRupee, LifeBuoy, CheckCircle2 } from "lucide-react"
import { useBookingsStore } from "@/lib/bookings-store"
import { useSupportStore } from "@/lib/support-store"
import { toast } from "@/lib/toast-store"
import { Button } from "@/components/ui/button"

interface Dispute {
  id: string
  bookingId: string
  raisedBy: string
  reason: string
  status: "open" | "resolved" | "closed"
  created: string
}

const INITIAL: Dispute[] = [
  { id: "d1", bookingId: "b_seed_2", raisedBy: "Customer", reason: "Pujari arrived late", status: "open", created: "2026-12-02" },
]

export function Disputes() {
  const [disputes, setDisputes] = React.useState<Dispute[]>(INITIAL)
  const bookings = useBookingsStore((s) => s.bookings)
  const updateBookingStatus = useBookingsStore((s) => s.updateBookingStatus)
  const { tickets, updateStatus } = useSupportStore()

  const refundRequests = bookings.filter((b) => b.refundRequested)
  const openTickets = tickets.filter((t) => t.status !== "closed" && t.status !== "resolved")

  const resolve = (id: string) => {
    setDisputes((prev) => prev.map((d) => (d.id === id ? { ...d, status: "resolved" } : d)))
    toast.success("Dispute marked resolved.")
  }

  const markRefundHandled = (bookingId: string) => {
    updateBookingStatus(bookingId, "cancelled")
    toast.success("Refund marked as handled (booking cancelled/refunded).")
  }

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-[26px] font-extrabold tracking-tight">Disputes & Refunds</h1>
        <p className="text-[13px] text-muted-foreground mt-1">Review disputes, refund requests, and support escalations.</p>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><IndianRupee className="size-5 text-primary" />Refund requests ({refundRequests.length})</h2>
        <div className="rounded-2xl border border-line bg-card shadow-soft divide-y divide-line">
          {refundRequests.length === 0 ? <div className="p-6 text-sm text-muted-foreground">No refund requests.</div> : refundRequests.map((b) => (
            <div key={b.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-foreground">{b.ceremony} <span className="text-muted-foreground font-normal">? {b.id}</span></p>
                <p className="text-[12px] text-muted-foreground">{b.customerName} ? {b.pujari} ? ?{b.amount.toLocaleString("en-IN")} ? status: {b.status}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="pill bg-warning/10 text-warning">refund requested</span>
                {b.status !== "cancelled" && <Button size="sm" variant="outline" onClick={() => markRefundHandled(b.id)}>Mark refunded</Button>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><ShieldAlert className="size-5 text-warning" />Disputes ({disputes.filter(d=>d.status==="open").length} open)</h2>
        <div className="rounded-2xl border border-line bg-card shadow-soft divide-y divide-line">
          {disputes.map((d) => (
            <div key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning grid place-items-center"><ShieldAlert className="size-5" /></div>
                <div>
                  <p className="text-[14px] font-semibold text-foreground">{d.reason}</p>
                  <p className="text-[12px] text-muted-foreground">{d.bookingId} ? raised by {d.raisedBy} ? {d.created}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`pill ${d.status === "open" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>{d.status}</span>
                {d.status === "open" && <button onClick={() => resolve(d.id)} className="h-9 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-[12px] font-semibold">Resolve</button>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><LifeBuoy className="size-5 text-primary" />Open support tickets ({openTickets.length})</h2>
        <div className="rounded-2xl border border-line bg-card shadow-soft divide-y divide-line">
          {openTickets.length === 0 ? <div className="p-6 text-sm text-muted-foreground">No open support tickets.</div> : openTickets.map((t) => (
            <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-foreground">{t.subject}</p>
                <p className="text-[12px] text-muted-foreground">{t.category} ? {t.priority} ? {new Date(t.createdAt).toLocaleString("en-IN")}</p>
                <p className="text-[13px] text-muted-foreground mt-1 line-clamp-2">{t.message}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="pill bg-primary/10 text-primary">{t.status}</span>
                <Button size="sm" variant="outline" onClick={() => { updateStatus(t.id, "resolved"); toast.success("Ticket resolved.") }}><CheckCircle2 className="size-3.5 mr-1" />Resolve</Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
