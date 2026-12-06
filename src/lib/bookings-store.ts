import { create } from "zustand"
import { persist } from "zustand/middleware"
import { useNotificationsStore } from "@/lib/notifications-store"

async function apiPatchBooking(payload: Record<string, unknown>) {
  try {
    await fetch('/api/bookings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  } catch {
    // demo/local fallback: local store already updated
  }
}


export type BookingStatus = "pending" | "accepted" | "ongoing" | "completed" | "cancelled"

export interface Booking {
  id: string
  ceremony: string
  date: string
  time?: string
  pujari: string
  pujariId: string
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

interface BookingsState {
  bookings: Booking[]
  createBooking: (input: {
    ceremony: string
    date: string
    time?: string
    pujari: string
    pujariId: string
    customerName: string
    customerId?: string
    amount: number
    location?: string
  }) => Booking
  updateBookingStatus: (id: string, status: BookingStatus) => void
  cancelBooking: (id: string) => void
  rescheduleBooking: (id: string, date: string, time?: string) => void
  requestRefund: (id: string) => void
  getForCustomer: (nameOrId: string) => Booking[]
  getForPujari: (nameOrId: string) => Booking[]
  getPendingForPujari: (nameOrId: string) => Booking[]
}

const seedBookings: Booking[] = [
  {
    id: "b_seed_1",
    ceremony: "Satyanarayan Puja",
    date: "2026-12-05",
    time: "6:00 PM",
    pujari: "Shri Sharma Ji",
    pujariId: "pujari_ss",
    customerName: "Darshan Patel",
    customerId: "u_darshan",
    status: "accepted",
    amount: 3500,
    location: "At home - Family",
    createdAt: new Date().toISOString(),
  },
  {
    id: "b_seed_2",
    ceremony: "Griha Pravesh",
    date: "2026-12-12",
    time: "10:00 AM",
    pujari: "Shri Verma Ji",
    pujariId: "pujari_sv",
    customerName: "Darshan Patel",
    customerId: "u_darshan",
    status: "pending",
    amount: 4200,
    location: "New office",
    createdAt: new Date().toISOString(),
  },
  {
    id: "b_seed_3",
    ceremony: "Lakshmi Puja",
    date: "2026-12-18",
    time: "9:00 AM",
    pujari: "Shri Patel Ji",
    pujariId: "pujari_sp",
    customerName: "Darshan Patel",
    customerId: "u_darshan",
    status: "pending",
    amount: 2800,
    location: "Diwali special",
    createdAt: new Date().toISOString(),
  },
  {
    id: "b_seed_4",
    ceremony: "Satyanarayan Puja",
    date: "2026-12-05",
    time: "6:00 PM",
    pujari: "Shri Sharma Ji",
    pujariId: "pujari_ss",
    customerName: "Priya Sharma",
    status: "pending",
    amount: 3500,
    location: "Home",
    createdAt: new Date().toISOString(),
  },
  {
    id: "b_seed_5",
    ceremony: "Griha Pravesh",
    date: "2026-12-12",
    time: "10:00 AM",
    pujari: "Shri Sharma Ji",
    pujariId: "pujari_ss",
    customerName: "Ramesh Verma",
    status: "pending",
    amount: 4200,
    location: "New office",
    createdAt: new Date().toISOString(),
  },
  {
    id: "b_seed_6",
    ceremony: "Lakshmi Puja",
    date: "2026-12-09",
    time: "9:00 AM",
    pujari: "Shri Sharma Ji",
    pujariId: "pujari_ss",
    customerName: "Anil Kumar",
    status: "pending",
    amount: 2800,
    location: "Home",
    createdAt: new Date().toISOString(),
  },
]

export const useBookingsStore = create<BookingsState>()(
  persist(
    (set, get) => ({
      bookings: seedBookings,
      createBooking: (input) => {
        const booking: Booking = {
          ...input,
          id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          status: "pending",
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ bookings: [booking, ...state.bookings] }))
        try { useNotificationsStore.getState().add({ title: "Booking placed", body: `${input.ceremony} with ${input.pujari} on ${input.date}`, kind: "booking", href: "/dashboard/bookings" }) } catch {}
        void fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerId: input.customerId || 'demo_customer',
            ceremony: input.ceremony,
            scheduledTime: input.date ? new Date(input.date + (input.time ? 'T' + input.time : 'T09:00')).toISOString() : undefined,
            address: input.location,
            fare: input.amount,
            notes: input.ceremony,
          }),
        }).catch(() => null)
        return booking
      },
      updateBookingStatus: (id, status) =>
        set((state) => ({
          bookings: state.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
        })),
      cancelBooking: (id) => {
        void apiPatchBooking({ id, action: "cancel" })
        try { useNotificationsStore.getState().add({ title: "Booking cancelled", body: "A booking was cancelled.", kind: "booking", href: "/dashboard/bookings" }) } catch {}
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, status: "cancelled" } : b
          ),
        }))
      },
      rescheduleBooking: (id, date, time) => {
        void apiPatchBooking({ id, action: "reschedule", date, time })
        try { useNotificationsStore.getState().add({ title: "Booking rescheduled", body: `Rescheduled to ${date}${time ? " at "+time : ""}.`, kind: "booking", href: "/dashboard/bookings" }) } catch {}
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, rescheduledFrom: b.date, date, time: time ?? b.time, status: "pending" } : b
          ),
        }))
      },
      requestRefund: (id) => {
        void apiPatchBooking({ id, action: "refund" })
        try { useNotificationsStore.getState().add({ title: "Refund requested", body: "Your refund request was submitted.", kind: "refund", href: "/dashboard/bookings" }) } catch {}
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, refundRequested: true } : b
          ),
        }))
      },
      getForCustomer: (nameOrId) =>
        get().bookings.filter(
          (b) =>
            b.customerName.toLowerCase().includes(nameOrId.toLowerCase()) ||
            b.customerId === nameOrId
        ),
      getForPujari: (nameOrId) =>
        get().bookings.filter(
          (b) =>
            b.pujari.toLowerCase().includes(nameOrId.toLowerCase()) ||
            b.pujariId === nameOrId
        ),
      getPendingForPujari: (nameOrId) =>
        get()
          .getForPujari(nameOrId)
          .filter((b) => b.status === "pending"),
    }),
    { name: "pujaquick-bookings" }
  )
)
