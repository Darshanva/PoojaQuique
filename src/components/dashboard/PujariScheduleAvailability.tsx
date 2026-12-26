"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth/AuthProvider"
import { useBookingsStore, type Booking } from "@/lib/bookings-store"
import { refreshMyAvailability } from "@/lib/availability"
import {
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  MessageSquare,
  XCircle,
} from "lucide-react"
import { HashScroll, HubSection } from "@/components/dashboard/HubPrimitives"
import { Availability } from "@/components/dashboard/Availability"

type WeekSlot = { dayOfWeek: number; startTime: string; endTime: string; isActive: boolean }
type MyAvailability = {
  id: string
  userId: string
  isOnline: boolean
  acceptingBookings: boolean
  emergencyAvailable: boolean
  availability: WeekSlot[]
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function toYMD(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

const STATUS_STYLES: Record<string, { label: string; cls: string; dot: string }> = {
  pending: { label: "Pending", cls: "bg-warning/10 text-warning", dot: "bg-warning" },
  accepted: { label: "Accepted", cls: "bg-primary/10 text-primary", dot: "bg-primary" },
  ongoing: { label: "Ongoing", cls: "bg-secondary/10 text-secondary", dot: "bg-secondary" },
  completed: { label: "Completed", cls: "bg-success/10 text-success", dot: "bg-success" },
  cancelled: { label: "Cancelled", cls: "bg-muted text-muted-foreground", dot: "bg-muted-foreground/50" },
}

export function PujariScheduleAvailability() {
  const { user } = useAuth()
  const userId = user?.id
  const [me, setMe] = React.useState<MyAvailability | null>(null)
  const [loadingSchedule, setLoadingSchedule] = React.useState(true)
  const [scheduleError, setScheduleError] = React.useState<string | null>(null)

  const loadSchedule = React.useCallback(async () => {
    setLoadingSchedule(true)
    setScheduleError(null)
    try {
      const res = await fetch("/api/pujari/availability", { credentials: "include", cache: "no-store" })
      const data = await res.json().catch(() => null) as {
        success?: boolean
        availability?: MyAvailability[]
      } | null
      if (!res.ok || !data?.success || !Array.isArray(data.availability)) {
        throw new Error("Could not load your weekly schedule.")
      }
      const row = (userId ? data.availability.find((a) => a.userId === userId) : undefined)
        ?? data.availability[0]
        ?? null
      setMe(row)
      await refreshMyAvailability(userId)
    } catch (e) {
      setScheduleError(e instanceof Error ? e.message : "Could not load your weekly schedule.")
    } finally {
      setLoadingSchedule(false)
    }
  }, [userId])

  React.useEffect(() => { queueMicrotask(() => { void loadSchedule() }) }, [loadSchedule])

  const activeDays = React.useMemo(() => {
    const set = new Set<number>()
    ;(me?.availability || []).forEach((s) => {
      if (s.isActive) set.add(s.dayOfWeek)
    })
    return set
  }, [me])

  return (
    <div className="space-y-5">
      <HashScroll />

      {/* SECTION 1: Availability */}
      <div id="availability" className="scroll-mt-24 space-y-3">
        <Availability embedded />

        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-[15px] font-semibold text-foreground">Working hours</h3>
              <p className="text-[11px] text-muted-foreground">
                Weekly schedule used for instant booking eligibility and calendar availability
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={cn("pill", me?.acceptingBookings ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
                {me?.acceptingBookings ? "Accepting bookings" : "Bookings paused"}
              </span>
              <span className={cn("pill", me?.emergencyAvailable ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground")}>
                {me?.emergencyAvailable ? "Emergency ready" : "Emergency off"}
              </span>
            </div>
          </div>

          {scheduleError ? (
            <div className="rounded-xl border border-danger/20 bg-danger/10 px-3 py-2.5 text-xs text-danger">
              {scheduleError}{" "}
              <button type="button" onClick={() => void loadSchedule()} className="font-semibold underline">
                Retry
              </button>
            </div>
          ) : loadingSchedule ? (
            <p className="text-xs text-muted-foreground">Loading your schedule…</p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {DAYS.map((day, i) => {
                const slot = (me?.availability || []).find((s) => s.dayOfWeek === i && s.isActive)
                const blocked = !slot || me?.isOnline === false
                return (
                  <div
                    key={day}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-center",
                      blocked ? "border-border bg-muted/40" : "border-success/20 bg-success/5"
                    )}
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{day}</p>
                    <p className={cn("mt-1 text-[12px] font-semibold", blocked ? "text-muted-foreground" : "text-foreground")}>
                      {slot ? `${slot.startTime} – ${slot.endTime}` : "Blocked"}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: Calendar + SECTION 3: Bookings for Selected Date */}
      <ScheduleCalendar activeDays={activeDays} isOnline={me?.isOnline ?? null} />
    </div>
  )
}

function ScheduleCalendar({ activeDays, isOnline }: { activeDays: Set<number>; isOnline: boolean | null }) {
  const bookings = useBookingsStore((s) => s.bookings)
  const hydrated = useBookingsStore((s) => s.hydrated)
  const updateBookingStatus = useBookingsStore((s) => s.updateBookingStatus)
  const [selectedDate, setSelectedDate] = React.useState(() => toYMD(new Date()))
  const [view, setView] = React.useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [expanded, setExpanded] = React.useState<string | null>(null)

  const today = React.useMemo(() => toYMD(new Date()), [])
  const byDate = React.useMemo(() => {
    const map = new Map<string, Booking[]>()
    bookings.forEach((b) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) return
      const list = map.get(b.date) || []
      list.push(b)
      map.set(b.date, list)
    })
    return map
  }, [bookings])

  const dayBookings = byDate.get(selectedDate) || []
  const firstOfMonth = new Date(view.year, view.month, 1)
  const startOffset = firstOfMonth.getDay()
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(view.year, view.month, 1 - startOffset + i)
    return { date: d, ymd: toYMD(d), inMonth: d.getMonth() === view.month }
  })

  const moveMonth = (delta: number) => {
    const d = new Date(view.year, view.month + delta, 1)
    setView({ year: d.getFullYear(), month: d.getMonth() })
  }

  const selectedLabel = React.useMemo(() => {
    const [y, m, d] = selectedDate.split("-").map(Number)
    return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  }, [selectedDate])

  return (
    <>
      <HubSection
        id="calendar"
        title="Calendar"
        subtitle="Select a date to view its bookings below"
        action={
          <button
            type="button"
            onClick={() => {
              const now = new Date()
              setView({ year: now.getFullYear(), month: now.getMonth() })
              setSelectedDate(toYMD(now))
            }}
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted"
          >
            Today
          </button>
        }
      >
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-heading text-[15px] font-semibold text-foreground">
              {firstOfMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => moveMonth(-1)}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition hover:bg-muted"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => moveMonth(1)}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition hover:bg-muted"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {DAYS.map((d) => <span key={d}>{d}</span>)}
          </div>

          <div className="mt-1.5 grid grid-cols-7 gap-1">
            {cells.map(({ date, ymd, inMonth }) => {
              const list = byDate.get(ymd) || []
              const statuses = list.map((b) => b.status)
              const hasPending = statuses.includes("pending")
              const hasConfirmed = statuses.some((s) => s === "accepted" || s === "ongoing")
              const hasCompleted = statuses.includes("completed")
              const hasCancelled = statuses.every((s) => s === "cancelled") && statuses.length > 0
              const unavailable = !hasPending && !hasConfirmed && !hasCompleted &&
                (activeDays.size > 0 && !activeDays.has(date.getDay()) || isOnline === false)
              const isSelected = ymd === selectedDate
              const isToday = ymd === today

              const tone = hasCompleted
                ? "bg-success/15 text-success border-success/35"
                : hasPending
                  ? "bg-warning/15 text-warning border-warning/35"
                  : hasConfirmed
                    ? "bg-primary/15 text-primary border-primary/35"
                    : hasCancelled
                      ? "bg-muted text-muted-foreground border-border"
                      : unavailable
                        ? "bg-muted/35 text-muted-foreground/60 border-border/60"
                        : "bg-surface/60 text-foreground border-border"

              return (
                <button
                  key={ymd}
                  type="button"
                  onClick={() => {
                    setSelectedDate(ymd)
                    if (!inMonth) setView({ year: date.getFullYear(), month: date.getMonth() })
                    setExpanded(null)
                  }}
                  aria-pressed={isSelected}
                  aria-label={`${date.toDateString()}, ${list.length} booking${list.length === 1 ? "" : "s"}${unavailable ? ", unavailable" : ""}`}
                  className={cn(
                    "relative flex min-h-10 flex-col items-center justify-center rounded-xl border text-[12.5px] font-semibold transition sm:min-h-12 sm:text-sm",
                    !inMonth && "opacity-40",
                    tone,
                    isSelected && "ring-2 ring-[#C97858] ring-offset-1 ring-offset-card",
                    isToday && !isSelected && "border-[#C97858]"
                  )}
                >
                  <span>{date.getDate()}</span>
                  {list.length > 0 ? (
                    <span className="mt-0.5 flex items-center gap-0.5">
                      {Array.from(new Set(statuses.map((s) => STATUS_STYLES[s]?.dot || "bg-muted-foreground")))
                        .slice(0, 3)
                        .map((dot, idx) => <span key={idx} className={cn("size-1.5 rounded-full", dot)} />)}
                    </span>
                  ) : isToday ? (
                    <span className="mt-0.5 text-[9px] font-bold uppercase text-ember">today</span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border pt-3 text-[10.5px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-warning" /> Pending</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-primary" /> Confirmed</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-success" /> Completed</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-muted-foreground/50" /> Cancelled</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded border border-border bg-muted/50" /> Unavailable</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded border border-[#C97858]" /> Today</span>
          </div>
        </div>
      </HubSection>

      <HubSection
        id="selected-date-bookings"
        title="Bookings for Selected Date"
        subtitle={selectedLabel}
      >
        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          {!hydrated ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Loading bookings…</p>
          ) : dayBookings.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No bookings scheduled for this date.</p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                <p className="text-xs font-semibold text-foreground">
                  {dayBookings.length} booking{dayBookings.length === 1 ? "" : "s"} on {selectedDate}
                </p>
                <p className="text-xs text-muted-foreground">
                  Total ₹{dayBookings.reduce((s, b) => s + Number(b.amount || 0), 0).toLocaleString("en-IN")}
                </p>
              </div>
              {dayBookings.map((b) => {
                const style = STATUS_STYLES[b.status] || STATUS_STYLES.pending
                const isExpanded = expanded === b.id
                return (
                  <div key={b.id} className="rounded-xl border border-border bg-canvas/50 p-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-foreground">{b.ceremony}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {b.customerName || "Customer"} · {b.time || "Time not set"}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                          {b.location && (
                            <span className="inline-flex items-center gap-1"><MapPin className="size-3" />{b.location}</span>
                          )}
                          <span className="inline-flex items-center gap-1"><Clock3 className="size-3" />{b.date}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn("pill", style.cls)}>{style.label}</span>
                        <span className="text-[14px] font-bold text-foreground">₹{Number(b.amount || 0).toLocaleString("en-IN")}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpanded(isExpanded ? null : b.id)}
                        className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted"
                      >
                        {isExpanded ? "Hide details" : "View Details"}
                      </button>
                      {b.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, "accepted")}
                            className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
                          >
                            <CheckCircle className="size-3.5" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, "cancelled")}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-danger transition hover:bg-danger/10"
                          >
                            <XCircle className="size-3.5" /> Reject
                          </button>
                        </>
                      )}
                      {b.customerId && (
                        <a
                          href={`/dashboard/pujari/chat?with=${encodeURIComponent(b.customerId)}&name=${encodeURIComponent(b.customerName)}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted"
                        >
                          <MessageSquare className="size-3.5" /> Message
                        </a>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="mt-3 grid gap-2 rounded-xl border border-border bg-surface p-3 text-xs text-muted-foreground sm:grid-cols-2">
                        <p><span className="font-semibold text-foreground">Booking ID:</span> {b.id}</p>
                        <p><span className="font-semibold text-foreground">Customer:</span> {b.customerName || "—"}</p>
                        <p><span className="font-semibold text-foreground">Location:</span> {b.location || "—"}</p>
                        <p><span className="font-semibold text-foreground">Created:</span> {b.createdAt.slice(0, 10)}</p>
                        <p><span className="font-semibold text-foreground">Amount:</span> ₹{Number(b.amount || 0).toLocaleString("en-IN")}</p>
                        <p><span className="font-semibold text-foreground">Status:</span> {style.label}</p>
                        {b.notes && <p className="sm:col-span-2"><span className="font-semibold text-foreground">Notes:</span> {b.notes}</p>}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </HubSection>
    </>
  )
}
