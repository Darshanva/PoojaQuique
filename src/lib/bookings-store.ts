import { create } from "zustand"
import { useNotificationsStore } from "@/lib/notifications-store"
import { emitRealtime, getRealtimeSocket } from "@/lib/realtime"

function joinBookingRoom(id: string) {
  const s = getRealtimeSocket()
  if (s) s.emit("join", `booking:${id}`)
}

export type BookingStatus = "pending" | "accepted" | "ongoing" | "completed" | "cancelled"

export interface Booking {
  id: string
  ceremony: string
  date: string
  time?: string
  pujari: string
  pujariId: string
  pujariUserId?: string
  customerName: string
  customerId?: string
  status: BookingStatus
  amount: number
  location?: string
  notes?: string
  createdAt: string
  refundRequested?: boolean
  rescheduledFrom?: string
}

export type BookingInput = { ceremony: string; date: string; time?: string; pujari: string; pujariId: string; customerName: string; customerId?: string; serviceId?: string; amount: number; location?: string }

interface BookingsState {
  bookings: Booking[]
  hydrated: boolean
  hydrate: () => Promise<void>
  createBooking: (input: BookingInput) => Booking & { ready: Promise<string> }
  updateBookingStatus: (id: string, status: BookingStatus) => void
  cancelBooking: (id: string) => void
  rescheduleBooking: (id: string, date: string, time?: string) => void
  requestRefund: (id: string) => void
  getForCustomer: (nameOrId: string) => Booking[]
  getForPujari: (nameOrId: string) => Booking[]
  getPendingForPujari: (nameOrId: string) => Booking[]
}

function mapBooking(b: Record<string, unknown>): Booking {
  return {
    id: String(b.id),
    ceremony: String(b.ceremony || b.notes || (b.service as { name?: string } | undefined)?.name || "Puja"),
    date: b.scheduledTime ? String(b.scheduledTime).slice(0, 10) : String(b.date || ""),
    time: b.scheduledTime ? new Date(String(b.scheduledTime)).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : (b.time ? String(b.time) : undefined),
    pujari: String((b.pujari as { user?: { name?: string } } | undefined)?.user?.name || b.pujari || "To be assigned"),
    pujariId: String(b.pujariId || ""),
    pujariUserId: (b.pujari as { user?: { id?: string } } | undefined)?.user?.id ? String((b.pujari as { user?: { id?: string } }).user!.id) : undefined,
    customerName: String((b.customer as { name?: string } | undefined)?.name || b.customerName || ""),
    customerId: b.customerId ? String(b.customerId) : undefined,
    status: (String(b.status || "pending").toLowerCase() as BookingStatus),
    amount: Number(b.fare ?? b.amount ?? 0),
    location: b.address ? String(b.address) : (b.location ? String(b.location) : undefined),
    notes: b.notes ? String(b.notes) : undefined,
    createdAt: String(b.createdAt || new Date().toISOString()),
    refundRequested: Boolean(b.refundRequested),
  }
}

function toApiDateTime(date?: string, time?: string): string | undefined {
  if (!date) return undefined
  // Already ISO datetime
  if (/^\d{4}-\d{2}-\d{2}T/.test(date)) {
    const d = new Date(date)
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
  }
  const m = date.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) {
    const d = new Date(date)
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
  }
  let hh = 9, mm = 0
  if (time) {
    const tm = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i)
    if (tm) {
      hh = parseInt(tm[1], 10); mm = parseInt(tm[2], 10)
      const ap = (tm[3] || "").toUpperCase()
      if (ap === "PM" && hh < 12) hh += 12
      if (ap === "AM" && hh === 12) hh = 0
    }
  }
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00`)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

async function apiPatchBooking(payload: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch('/api/bookings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: "include", body: JSON.stringify(payload) })
    if (!res.ok) return false
    const data = await res.json().catch(() => null) as { success?: boolean } | null
    return Boolean(data?.success)
  } catch { return false }
}

export const useBookingsStore = create<BookingsState>()((set, get) => ({
  bookings: [],
  hydrated: false,
  hydrate: async () => {
    try {
      const res = await fetch('/api/bookings', { credentials: 'include', cache: 'no-store' })
      const data = await res.json() as { bookings?: Record<string, unknown>[] }
      if (Array.isArray(data.bookings)) set({ bookings: data.bookings.map(mapBooking), hydrated: true })
      else set({ hydrated: true })
    } catch { set({ hydrated: true }) }
  },
  createBooking: (input) => {
    let resolveId: (id: string) => void = () => {}
    const ready = new Promise<string>((resolve) => { resolveId = resolve })
    const booking: Booking & { ready: Promise<string> } = { ...input, id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, status: "pending", createdAt: new Date().toISOString(), ready }
    set((state) => ({ bookings: [booking, ...state.bookings] }))
    joinBookingRoom(booking.id)
    try { useNotificationsStore.getState().add({ title: "Booking placed", body: `${input.ceremony} with ${input.pujari} on ${input.date}`, kind: "booking", href: "/dashboard/my-puja-hub#bookings" }) } catch {}
    void (async () => {
      try {
        const scheduledTime = toApiDateTime(input.date, input.time)
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            ...(input.customerId ? { customerId: input.customerId } : {}),
            ...(input.pujariId && !/^\d+$/.test(input.pujariId) ? { pujariId: input.pujariId } : {}),
            ...(input.serviceId ? { serviceId: input.serviceId } : {}),
            ceremony: input.ceremony,
            ...(scheduledTime ? { scheduledTime } : {}),
            address: input.location,
            fare: input.amount,
            notes: input.ceremony,
          }),
        })
        const data = await res.json().catch(() => null) as { booking?: { id?: string } } | null
        const realId = data?.booking?.id
        const tempId = booking.id
        if (res.ok && realId) {
          booking.id = realId
          resolveId(realId)
          joinBookingRoom(realId)
          useBookingsStore.setState((s) => ({ bookings: s.bookings.map((b) => (b.id === tempId ? { ...b, id: realId } : b)) }))
        } else resolveId(booking.id)
      } catch { resolveId(booking.id) /* optimistic local booking kept; will sync on hydrate */ }
    })()
    emitRealtime("booking:update", { type: "created", booking })
    return booking
  },
  updateBookingStatus: (id, status) => {
    set((state) => ({ bookings: state.bookings.map((b) => (b.id === id ? { ...b, status } : b)) }))
    joinBookingRoom(id)
    void apiPatchBooking({ id, action: 'status', status: status.toUpperCase() }).then((ok) => {
      if (ok) { emitRealtime("booking:update", { type: "status", id, status }); emitRealtime("tracking:update", { bookingId: id, status }) }
      else void get().hydrate()
    })
  },
  cancelBooking: (id) => {
    set((state) => ({ bookings: state.bookings.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)) }))
    joinBookingRoom(id)
    void apiPatchBooking({ id, action: "cancel" }).then((ok) => {
      if (ok) {
        try { useNotificationsStore.getState().add({ title: "Booking cancelled", body: "A booking was cancelled.", kind: "booking", href: "/dashboard/my-puja-hub#bookings" }) } catch {}
        emitRealtime("booking:update", { type: "cancelled", id }); emitRealtime("tracking:update", { bookingId: id, status: "cancelled" })
      } else void get().hydrate()
    })
  },
  rescheduleBooking: (id, date, time) => {
    set((state) => ({ bookings: state.bookings.map((b) => (b.id === id ? { ...b, rescheduledFrom: b.date, date, time: time ?? b.time, status: "pending" } : b)) }))
    joinBookingRoom(id)
    void apiPatchBooking({ id, action: "reschedule", date, time }).then((ok) => {
      if (ok) {
        try { useNotificationsStore.getState().add({ title: "Booking rescheduled", body: `Rescheduled to ${date}${time ? " at " + time : ""}.`, kind: "booking", href: "/dashboard/my-puja-hub#bookings" }) } catch {}
        emitRealtime("booking:update", { type: "rescheduled", id, date, time }); emitRealtime("tracking:update", { bookingId: id, status: "pending" })
      } else void get().hydrate()
    })
  },
  requestRefund: (id) => {
    joinBookingRoom(id)
    void apiPatchBooking({ id, action: "refund" }).then((ok) => {
      if (ok) {
        set((state) => ({ bookings: state.bookings.map((b) => (b.id === id ? { ...b, refundRequested: true } : b)) }))
        try { useNotificationsStore.getState().add({ title: "Refund requested", body: "Your refund request was submitted.", kind: "refund", href: "/dashboard/my-puja-hub#bookings" }) } catch {}
      } else void get().hydrate()
    })
  },
  getForCustomer: (nameOrId) => get().bookings.filter((b) => b.customerName.toLowerCase().includes(nameOrId.toLowerCase()) || b.customerId === nameOrId),
  getForPujari: (nameOrId) => get().bookings.filter((b) => b.pujari.toLowerCase().includes(nameOrId.toLowerCase()) || b.pujariId === nameOrId),
  getPendingForPujari: (nameOrId) => get().getForPujari(nameOrId).filter((b) => b.status === "pending"),
}))

let booking_socket_bound = false
if (typeof window !== "undefined" && !booking_socket_bound) {
  booking_socket_bound = true
  const socket = getRealtimeSocket()
  socket?.on("booking:update", (payload: unknown) => {
    const p = payload as { type?: string; id?: string; status?: BookingStatus; booking?: Booking } | null
    if (!p) return
    useBookingsStore.setState((s) => {
      if (p.type === "created" && p.booking && !s.bookings.some((b) => b.id === p.booking!.id)) return { bookings: [p.booking, ...s.bookings] }
      if (p.id && p.status) return { bookings: s.bookings.map((b) => (b.id === p.id ? { ...b, status: p.status as BookingStatus } : b)) }
      if (p.type === "cancelled" && p.id) return { bookings: s.bookings.map((b) => (b.id === p.id ? { ...b, status: "cancelled" } : b)) }
      return s
    })
  })
}
