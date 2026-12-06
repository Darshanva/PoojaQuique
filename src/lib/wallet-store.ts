import { create } from "zustand"

export interface WalletTransaction {
  id: string
  type: "credit" | "debit"
  amount: number
  description: string
  date: string
}

interface WalletState {
  balance: number
  transactions: WalletTransaction[]
  hydrated: boolean
  hydrate: () => Promise<void>
  addFunds: (amount: number) => void
  withdraw: (amount: number) => boolean
  pay: (amount: number, description: string) => boolean
}

async function api(action: "credit" | "debit", amount: number, description: string) {
  const res = await fetch("/api/wallet", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ amount, type: action, description }) })
  return res.json().catch(() => null)
}

export const useWalletStore = create<WalletState>()((set, get) => ({
  balance: 0,
  transactions: [],
  hydrated: false,
  hydrate: async () => {
    try {
      const res = await fetch("/api/wallet", { credentials: "include", cache: "no-store" })
      const data = await res.json() as { wallet?: { balance?: number; transactions?: Array<{ id: string; type: "credit"|"debit"; amount: number; description: string; createdAt: string }> } }
      if (data.wallet) {
        set({ balance: Number(data.wallet.balance || 0), transactions: (data.wallet.transactions || []).map((t) => ({ id: t.id, type: t.type, amount: Number(t.amount), description: t.description, date: String(t.createdAt).slice(0,10) })), hydrated: true })
      } else set({ hydrated: true })
    } catch { set({ hydrated: true }) }
  },
  addFunds: (amount) => {
    if (amount <= 0) return
    set((state) => ({ balance: state.balance + amount, transactions: [{ id: `tmp_${Date.now()}`, type: "credit", amount, description: "Wallet top-up", date: new Date().toISOString().slice(0, 10) }, ...state.transactions] }))
    void api("credit", amount, "Wallet top-up")
  },
  withdraw: (amount) => {
    if (amount <= 0 || amount > get().balance) return false
    set((state) => ({ balance: state.balance - amount, transactions: [{ id: `tmp_${Date.now()}`, type: "debit", amount, description: "Wallet withdrawal", date: new Date().toISOString().slice(0, 10) }, ...state.transactions] }))
    void api("debit", amount, "Wallet withdrawal")
    return true
  },
  pay: (amount, description) => {
    if (amount <= 0 || amount > get().balance) return false
    set((state) => ({ balance: state.balance - amount, transactions: [{ id: `tmp_${Date.now()}`, type: "debit", amount, description, date: new Date().toISOString().slice(0, 10) }, ...state.transactions] }))
    void api("debit", amount, description)
    return true
  },
}))
