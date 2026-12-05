import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface WishlistItem {
  id: string
  name: string
  pujari: string
  ceremony: string
  price: number
  addedDate: string
}

/** Ceremonies available to save to the wishlist. */
export const WISHLIST_CATALOG: Omit<WishlistItem, "addedDate">[] = [
  { id: "w_satyanarayan", name: "Satyanarayan Puja", pujari: "Shri Sharma Ji", ceremony: "Satyanarayan Puja", price: 3500 },
  { id: "w_lakshmi", name: "Lakshmi Puja", pujari: "Shri Verma Ji", ceremony: "Lakshmi Puja", price: 2800 },
  { id: "w_griha", name: "Griha Pravesh", pujari: "Shri Patel Ji", ceremony: "Griha Pravesh", price: 4200 },
  { id: "w_navgraha", name: "Navgraha Shanti", pujari: "Shri Sharma Ji", ceremony: "Navgraha Shanti", price: 5500 },
  { id: "w_ganesh", name: "Ganesh Puja", pujari: "Shri Patel Ji", ceremony: "Ganesh Puja", price: 2100 },
]

const seedItems: WishlistItem[] = WISHLIST_CATALOG.slice(0, 3).map((item) => ({
  ...item,
  addedDate: "2026-11-28",
}))

interface WishlistState {
  items: WishlistItem[]
  /** Add the next catalogue item that is not already saved. Returns the item or null. */
  addNext: () => WishlistItem | null
  removeItem: (id: string) => void
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: seedItems,
      addNext: () => {
        const current = get().items
        const next = WISHLIST_CATALOG.find((c) => !current.some((i) => i.id === c.id))
        if (!next) return null
        const item: WishlistItem = { ...next, addedDate: new Date().toISOString().slice(0, 10) }
        set({ items: [item, ...current] })
        return item
      },
      removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
    }),
    { name: "pujaquick_wishlist" }
  )
)
