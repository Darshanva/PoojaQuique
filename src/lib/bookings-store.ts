import { create } from "zustand"

export type BookingStatus = "pending" | "accepted" | "ongoing" | "completed" | "cancelled"

export interface Booking {
  id: string
  ceremony: string
  date: string
  pujari: string
  pujariId: string
  customerName: string
  status: BookingStatus
  amount: number
}

interface BookingsState {
  bookings: Booking[]
  createBooking: (input: {
    ceremony: string
    date: string
    pujari: string
    pujariId: string
    customerName: string
    amount: number
  }) => Booking
  updateBookingStatus: (id: string, status: BookingStatus) => void
  cancelBooking: (id: string) => void
}

export const useBookingsStore = create<BookingsState>((set) => ({
  bookings: [],
  createBooking: (input) => {
    const booking: Booking = {
      ...input,
      id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      status: "pending",
    }
    set((state) => ({ bookings: [booking, ...state.bookings] }))
    return booking
  },
  updateBookingStatus: (id, status) =>
    set((state) => ({
      bookings: state.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    })),
  cancelBooking: (id) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, status: "cancelled" } : b
      ),
    })),
}))
