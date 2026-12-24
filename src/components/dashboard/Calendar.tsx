"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { CheckCircle, ChevronLeft, ChevronRight } from "lucide-react"
import { useBookingsStore } from "@/lib/bookings-store"

export function Calendar() {
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(new Date())
  const storeBookings = useBookingsStore((s) => s.bookings)
  // Real bookings only (hydrated from /api/bookings) — no placeholder data
  const bookings = React.useMemo(
    () =>
      storeBookings
        .filter((b) => /^\d{4}-\d{2}-\d{2}$/.test(b.date))
        .map((b) => ({
          id: b.id,
          date: b.date,
          ceremony: b.ceremony,
          pujari: b.customerName || b.pujari,
          amount: b.amount,
          status: (b.status === "completed" ? "completed" : b.status === "cancelled" ? "cancelled" : "booked") as "completed" | "booked" | "cancelled",
        })),
    [storeBookings]
  )

  const nextMonth = () => {
    setSelectedDate(new Date(selectedDate!.getFullYear(), selectedDate!.getMonth() + 1, 1))
  }

  const prevMonth = () => {
    setSelectedDate(new Date(selectedDate!.getFullYear(), selectedDate!.getMonth() - 1, 1))
  }

  const renderDay = (date: Date) => {
    const dayBookings = bookings.filter(b => {
      const bDate = new Date(b.date)
      return bDate.getFullYear() === date.getFullYear() &&
        bDate.getMonth() === date.getMonth() &&
        bDate.getDate() === date.getDate()
    })

    const hasCompleted = dayBookings.some(b => b.status === "completed")
    const hasBooked = dayBookings.some(b => b.status === "booked")

    return (
      <div
        key={date.toISOString()}
        className={cn(
          "relative flex items-center justify-center size-9 min-[480px]:size-11 rounded-xl text-sm font-medium transition-colors",
          hasCompleted
            ? "bg-success/10 text-success"
            : hasBooked
              ? "bg-primary/10 text-primary"
              : "text-foreground border border-border"
        )}
      >
        {date.getDate()}
        {hasCompleted && <CheckCircle className="absolute -top-1 -right-1 size-3 text-success" />}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 mb-8 shadow-soft">
      <div className="flex items-center justify-between mb-6 border-b border-border pb-6">
        <h3 className="font-heading text-xl font-bold">Availability Calendar</h3>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={prevMonth}
            className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={nextMonth}
            className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 pt-4 border-b border-border">
        <div className="font-semibold text-xs text-muted-foreground">Sun</div>
        <div className="font-semibold text-xs text-muted-foreground">Mon</div>
        <div className="font-semibold text-xs text-muted-foreground">Tue</div>
        <div className="font-semibold text-xs text-muted-foreground">Wed</div>
        <div className="font-semibold text-xs text-muted-foreground">Thu</div>
        <div className="font-semibold text-xs text-muted-foreground">Fri</div>
        <div className="font-semibold text-xs text-muted-foreground">Sat</div>
      </div>

      <div className="grid grid-cols-7 gap-1 pt-2">
        {Array.from({ length: 42 }, (_, i) => {
          const date = new Date(selectedDate!)
          date.setDate(date.getDate() - selectedDate!.getDay() + i + 1)
          const isCurrentMonth = date.getMonth() === selectedDate!.getMonth()
          return isCurrentMonth ? renderDay(date) : <div className="border-border" key={"empty-" + i} />
        })}
      </div>
    </div>
  )
}