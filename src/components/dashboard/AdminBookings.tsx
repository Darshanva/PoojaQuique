"use client"

import * as React from "react"
import { toast } from "@/lib/toast-store"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CalendarX, CheckCircle, Trash, Clock2 } from "lucide-react"

export { AdminBookings as Bookings }

type BookingStatusKey = "pending" | "accepted" | "ongoing" | "completed" | "cancelled"
type BookingRow = {
  id: string
  userName: string
  pujariName: string
  ceremony: string
  date: string
  amount: number
  status: BookingStatusKey
  createdAt: string
}

const STATUS_DEFS: Array<{ key: BookingStatusKey; label: string }> = [
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "ongoing", label: "Ongoing" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
]

function toRow(b: Record<string, unknown>): BookingRow {
  const customer = b.customer as { name?: string } | undefined
  const pujariRel = b.pujari as { user?: { name?: string } } | undefined
  const service = b.service as { name?: string } | undefined
  return {
    id: String(b.id),
    userName: customer?.name || "Customer",
    pujariName: pujariRel?.user?.name || "Unassigned",
    ceremony: service?.name || String(b.notes || "Puja booking"),
    date: b.scheduledTime ? String(b.scheduledTime).slice(0, 10) : "To be scheduled",
    amount: Number(b.fare ?? 0),
    status: String(b.status || "PENDING").toLowerCase() as BookingRow["status"],
    createdAt: String(b.createdAt || "").slice(0, 10),
  }
}

export function AdminBookings() {
  const [bookings, setBookings] = React.useState<BookingRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [statusFilter, setStatusFilter] = React.useState<"all" | BookingStatusKey>("all")
  const [showFilter, setShowFilter] = React.useState(false)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [limit, setLimit] = React.useState(50)
  const [hasMore, setHasMore] = React.useState(false)
  const [assignOptions, setAssignOptions] = React.useState<Array<{ id: string; name: string }>>([])
  const [assignChoice, setAssignChoice] = React.useState<Record<string, string>>({})

  const reload = React.useCallback(async (lim = 50) => {
    setLoading(true); setLoadError(null)
    try {
      const res = await fetch(`/api/bookings?limit=${lim}`, { credentials: "include", cache: "no-store" })
      const data = await res.json().catch(() => null) as { success?: boolean; bookings?: Array<Record<string, unknown>>; error?: string } | null
      if (!res.ok || !data?.success) { setLoadError(data?.error || "Could not load bookings."); setBookings([]); return }
      const rows = (data.bookings || []).map(toRow)
      setBookings(rows); setHasMore(rows.length >= lim)
    } catch {
      setLoadError("Could not load bookings. Please try again.")
    } finally { setLoading(false) }
  }, [])

  React.useEffect(() => { queueMicrotask(() => { void reload() }) }, [reload])

  // Verified pujaris available for assignment to unassigned bookings
  React.useEffect(() => {
    let cancelled = false
    fetch("/api/pujari/availability", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((d: { availability?: Array<Record<string, unknown>> }) => {
        if (cancelled || !Array.isArray(d.availability)) return
        setAssignOptions(
          d.availability
            .filter((p) => p.isVerified)
            .map((p) => ({ id: String(p.id), name: String(p.name || "Pujari") }))
        )
      })
      .catch(() => null)
    return () => { cancelled = true }
  }, [])

  const patch = async (id: string, payload: Record<string, unknown>, apply: (b: BookingRow) => BookingRow) => {
    setBusy(id)
    const res = await fetch("/api/bookings", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ id, ...payload }) }).catch(() => null)
    setBusy(null)
    if (!res || !res.ok) {
      const errData = res ? await res.json().catch(() => null) as { error?: string } | null : null
      toast.error(errData?.error ? `Could not update booking: ${errData.error}` : "Could not update booking.")
      return
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? apply(b) : b)))
    toast.success("Booking updated.")
  }

  const filtered = statusFilter === "all" ? bookings : bookings.filter((b) => b.status === statusFilter)

  return (
    <div     className="animate-in fade-in duration-300">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 mb-8 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h3 className="font-heading text-xl font-bold">All Bookings</h3>
          <Button variant="outline" size="sm" onClick={() => setShowFilter((v) => !v)}><CalendarX className="size-4 mr-2" /> Filter</Button>
        </div>

        {showFilter && (
          <div className="mb-5 flex items-center gap-2">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | BookingStatusKey)} className="h-10 px-3 rounded-xl border border-line bg-surface text-sm" aria-label="Filter by status">
              <option value="all">All statuses</option>
              {STATUS_DEFS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
            <Button variant="outline" size="sm" onClick={() => setStatusFilter("all")}>Clear</Button>
          </div>
        )}

        {loadError && <div className="mb-4 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">{loadError}</div>}

        <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table className="data-table w-full rounded-xl border border-border">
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
              {loading && <tr><td colSpan={8} className="p-8 text-center text-sm text-muted-foreground">Loading bookings...</td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-sm text-muted-foreground">No bookings found</td></tr>}
              {filtered.map((booking) => (
                <tr key={booking.id} className="border-b border-border hover:bg-primary/5">
                  <td className="font-medium">{booking.userName}</td>
                  <td className="font-medium">{booking.pujariName}</td>
                  <td className="text-sm text-muted-foreground">{booking.ceremony}</td>
                  <td>{booking.date}</td>
                  <td className="font-medium">₹{booking.amount.toLocaleString("en-IN")}</td>
                  <td>
                    <span className={cn("px-2 py-1 rounded text-xs font-medium", "bg-primary/10 text-primary")}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="text-sm text-muted-foreground">{booking.createdAt}</td>
                  <td>
                    <div className="flex gap-2">
                      {booking.status !== "completed" && booking.status !== "cancelled" && (
                        <Button variant="ghost" size="sm" disabled={busy === booking.id} onClick={() => void patch(booking.id, { action: "status", status: "COMPLETED" }, (b) => ({ ...b, status: "completed" }))}>
                          <CheckCircle className="size-3" /> Complete
                        </Button>
                      )}
                      {booking.status !== "cancelled" && (
                        <Button variant="ghost" size="sm" disabled={busy === booking.id} onClick={() => void patch(booking.id, { action: "cancel" }, (b) => ({ ...b, status: "cancelled" }))}>
                          <Trash className="size-3" /> Cancel
                        </Button>
                      )}
                      {booking.status !== "pending" && booking.status !== "cancelled" && (
                        <Button variant="ghost" size="sm" disabled={busy === booking.id} onClick={() => void patch(booking.id, { action: "status", status: "PENDING" }, (b) => ({ ...b, status: "pending" }))}>
                          <Clock2 className="size-3" /> Reset
                        </Button>
                      )}
                      {booking.pujariName === "Unassigned" && booking.status !== "cancelled" && booking.status !== "completed" && (
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Select pujari to assign to booking ${booking.id}`}
                            value={assignChoice[booking.id] || ""}
                            onChange={(e) => setAssignChoice((s) => ({ ...s, [booking.id]: e.target.value }))}
                            className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-sm sm:flex-none sm:min-w-[160px]"
                          >
                            <option value="">Select pujari</option>
                            {assignOptions.map((p) => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>
                          <Button
                            size="sm"
                            disabled={!assignChoice[booking.id] || busy === booking.id}
                            onClick={() => {
                              const pid = assignChoice[booking.id]
                              const pname = assignOptions.find((p) => p.id === pid)?.name || "Pujari"
                              void patch(booking.id, { action: "assign", pujariId: pid }, (b) => ({ ...b, pujariName: pname }))
                            }}
                          >
                            Assign
                          </Button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasMore && <div className="pt-4 flex justify-center"><Button variant="outline" size="sm" onClick={() => { const n = limit + 50; setLimit(n); void reload(n) }}>Load more</Button></div>}

        <div className="mt-8 pt-6 border-t border-border">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Status Distribution</h4>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {STATUS_DEFS.map((s) => (
              <div key={s.key} className="flex items-center gap-2">
                <span className={cn("px-2 py-1 rounded text-xs font-medium", "bg-primary/10 text-primary")}>
                  {s.label}
                </span>
                <span className="text-xs font-medium">{bookings.filter(b => b.status === s.key).length}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
