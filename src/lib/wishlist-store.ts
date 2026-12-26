import { create } from "zustand"

export interface WishlistItem {
  id: string
  name: string
  pujari: string
  ceremony: string
  price: number
  addedDate: string
}

export const WISHLIST_CATALOG: Omit<WishlistItem, "addedDate">[] = [
  { id: "w_satyanarayan", name: "Satyanarayan Puja", pujari: "Shri Sharma Ji", ceremony: "Satyanarayan Puja", price: 3500 },
  { id: "w_lakshmi", name: "Lakshmi Puja", pujari: "Shri Verma Ji", ceremony: "Lakshmi Puja", price: 2800 },
  { id: "w_griha", name: "Griha Pravesh", pujari: "Shri Patel Ji", ceremony: "Griha Pravesh", price: 4200 },
  { id: "w_navgraha", name: "Navgraha Shanti", pujari: "Shri Sharma Ji", ceremony: "Navgraha Shanti", price: 5500 },
  { id: "w_ganesh", name: "Ganesh Puja", pujari: "Shri Patel Ji", ceremony: "Ganesh Puja", price: 2100 },
]

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

interface WishlistState {
  items: WishlistItem[]
  hydrated: boolean
  hydrate: () => Promise<void>
  addNext: () => WishlistItem | null
  addItem: (item: Omit<WishlistItem, "addedDate"> & { addedDate?: string }) => void
  removeItem: (id: string) => void
  hasCeremony: (ceremony: string) => boolean
}

export const useWishlistStore = create<WishlistState>()((set, get) => ({
  items: [],
  hydrated: false,
  hydrate: async () => {
    try {
      const res = await fetch("/api/wishlist", { credentials: "include", cache: "no-store" })
      const data = await res.json() as { items?: Array<{ id: string; serviceSlug?: string; createdAt?: string }> }
      const items = (data.items || []).map((r) => {
        const found = WISHLIST_CATALOG.find((c) => slug(c.ceremony) === r.serviceSlug)
        if (!found) return null
        return { ...found, id: String(r.id), addedDate: String(r.createdAt || "").slice(0, 10) || new Date().toISOString().slice(0, 10) }
      }).filter((x): x is NonNullable<typeof x> => Boolean(x))
      set({ items, hydrated: true })
    } catch { set({ hydrated: true }) }
  },
  addNext: () => {
    const current = get().items
    const next = WISHLIST_CATALOG.find((c) => !current.some((i) => i.ceremony === c.ceremony))
    if (!next) return null
    const item: WishlistItem = { ...next, id: `tmp_${Date.now()}`, addedDate: new Date().toISOString().slice(0, 10) }
    set({ items: [item, ...current] })
    void fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ serviceSlug: slug(next.ceremony) }) })
    return item
  },
  addItem: (item) => {
    if (get().items.some((i) => i.ceremony === item.ceremony)) return
    const next: WishlistItem = { ...item, addedDate: item.addedDate ?? new Date().toISOString().slice(0, 10) }
    set((state) => ({ items: [next, ...state.items] }))
    void fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ serviceSlug: slug(item.ceremony) }) })
  },
  removeItem: (id) => {
    const item = get().items.find((i) => i.id === id)
    set((state) => ({ items: state.items.filter((i) => i.id !== id) }))
    void fetch("/api/wishlist", { method: "DELETE", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(item ? { id: item.id.startsWith("tmp_") ? undefined : item.id, serviceSlug: slug(item.ceremony) } : { id }) })
  },
  hasCeremony: (ceremony) => get().items.some((i) => i.ceremony === ceremony),
}))
