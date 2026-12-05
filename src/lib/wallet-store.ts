import { create } from "zustand"
import { persist } from "zustand/middleware"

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
  addFunds: (amount: number) => void
  withdraw: (amount: number) => boolean
  pay: (amount: number, description: string) => boolean
}

const seedTransactions: WalletTransaction[] = [
  { id: "t1", type: "credit", amount: 5000, description: "Initial wallet credit", date: "2026-11-20" },
  { id: "t2", type: "debit", amount: 1200, description: "Ganesh Puja booking", date: "2026-11-25" },
  { id: "t3", type: "credit", amount: 3000, description: "Referral bonus", date: "2026-11-18" },
  { id: "t4", type: "debit", amount: 850, description: "Wedding Ceremony booking", date: "2026-11-15" },
]

export const useWalletStore = create<WalletState>()(
  persist(
    (set, get) => ({
      balance: 8500,
      transactions: seedTransactions,
      addFunds: (amount) => {
        if (amount <= 0) return
        set((state) => ({
          balance: state.balance + amount,
          transactions: [
            {
              id: `t_${Date.now()}`,
              type: "credit",
              amount,
              description: "Wallet top-up",
              date: new Date().toISOString().slice(0, 10),
            },
            ...state.transactions,
          ],
        }))
      },
      withdraw: (amount) => {
        if (amount <= 0 || amount > get().balance) return false
        set((state) => ({
          balance: state.balance - amount,
          transactions: [
            {
              id: `t_${Date.now()}`,
              type: "debit",
              amount,
              description: "Wallet withdrawal",
              date: new Date().toISOString().slice(0, 10),
            },
            ...state.transactions,
          ],
        }))
        return true
      },
      pay: (amount, description) => {
        if (amount <= 0 || amount > get().balance) return false
        set((state) => ({
          balance: state.balance - amount,
          transactions: [
            {
              id: `t_${Date.now()}`,
              type: "debit",
              amount,
              description,
              date: new Date().toISOString().slice(0, 10),
            },
            ...state.transactions,
          ],
        }))
        return true
      },
    }),
    { name: "pujaquick_wallet" }
  )
)
