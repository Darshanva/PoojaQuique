import { create } from "zustand"

export interface WalletTransaction {
  id: string
  type: "credit" | "debit"
  amount: number
  description: string
  date: string
}

type ApiWallet = {
  balance?: number
  transactions?: Array<{ id: string; type: "credit" | "debit"; amount: number; description: string; createdAt: string }>
}

interface WalletState {
  balance: number
  transactions: WalletTransaction[]
  hydrated: boolean
  hydrate: () => Promise<void>
  addFunds: (amount: number, source?: "loyalty_redemption" | "wallet_topup") => Promise<{ ok: boolean; error?: string }>
  withdraw: (amount: number) => Promise<boolean>
  pay: (amount: number, description: string) => Promise<boolean>
}

function applyWallet(data: { wallet?: ApiWallet } | null): Partial<WalletState> | undefined {
  if (!data?.wallet) return undefined
  return {
    balance: Number(data.wallet.balance || 0),
    transactions: (data.wallet.transactions || []).map((t) => ({
      id: t.id,
      type: t.type,
      amount: Number(t.amount),
      description: t.description,
      date: String(t.createdAt).slice(0, 10),
    })),
  }
}

async function api(payload: Record<string, unknown>) {
  const res = await fetch("/api/wallet", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => null) as ({ success?: boolean; error?: string; wallet?: ApiWallet } | null)
  return { ok: res.ok && Boolean(data?.success), error: data?.error || "Wallet request failed", state: applyWallet(data) }
}

export const useWalletStore = create<WalletState>()((set) => ({
  balance: 0,
  transactions: [],
  hydrated: false,
  hydrate: async () => {
    try {
      const res = await fetch("/api/wallet", { credentials: "include", cache: "no-store" })
      const data = await res.json().catch(() => null) as { wallet?: ApiWallet } | null
      const state = applyWallet(data)
      set({ ...(state || {}), hydrated: true })
    } catch { set({ hydrated: true }) }
  },
  addFunds: async (amount, source = "wallet_topup") => {
    if (amount <= 0) return { ok: false, error: "Invalid amount" }
    const r = await api({ amount, type: "credit", source })
    if (r.ok && r.state) set(r.state)
    return { ok: r.ok, error: r.error }
  },
  withdraw: async (amount) => {
    if (amount <= 0) return false
    const r = await api({ amount, type: "debit", description: "Wallet withdrawal" })
    if (r.ok && r.state) set(r.state)
    return r.ok
  },
  pay: async (amount, description) => {
    if (amount <= 0) return false
    const r = await api({ amount, type: "debit", description })
    if (r.ok && r.state) set(r.state)
    return r.ok
  },
}))
