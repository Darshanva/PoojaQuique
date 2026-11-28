"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Star, CreditCard, Banknote, Loader2, Circle, Check } from "lucide-react"

export function Wallet() {
  const [balance, setBalance] = React.useState<number | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const [transactions, setTransactions] = React.useState<Array<{
    id: string
    type: "credit" | "debit"
    amount: number
    description: string
    date: string
  }>>([])

  const reloadBalance = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setBalance(8500 + Math.floor(Math.random() * 5000))
    setTransactions([
      { id: "1", type: "credit", amount: 5000, description: "Initial wallet credit", date: "2026-11-20" },
      { id: "2", type: "debit", amount: 1200, description: "Ganesh Puja booking", date: "2026-11-25" },
      { id: "3", type: "credit", amount: 3000, description: "Referral bonus", date: "2026-11-18" },
      { id: "4", type: "debit", amount: 850, description: "Wedding Ceremony booking", date: "2026-11-15" },
    ])
    setIsLoading(false)
  }

  const handleAddFunds = async (amount: number) => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setBalance(prev => (prev ? prev + amount : amount))
    setIsLoading(false)
    alert(`₹${amount.toLocaleString("en-IN")} added to wallet successfully!`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-xl font-bold">Wallet</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={reloadBalance}
            className="hidden sm:block"
          >
            Refresh
          </Button>
        </div>

        <div className="glass p-4 rounded-xl mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
              <Star className="size-5 text-secondary" />
            </div>
            <div>
              <p className="font-medium text-foreground">Wallet Balance</p>
              <p className="text-4xl font-bold text-secondary" id="wallet-balance">
                {balance ? `₹${balance.toLocaleString("en-IN")}` : "Loading..."}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="p-4 glass rounded-xl">
              <Loader2 className="size-4 mx-auto mb-2" />
              <span className="text-sm text-muted-foreground">Loading balance...</span>
            </div>
          ) : (
            <div>
              <p className="text-xs text-muted-foreground">Available Balance</p>
              <p className="font-heading text-2xl font-bold text-secondary">₹{balance?.toLocaleString("en-IN") || "0"}</p>
            </div>
          )}

          <div>
            <p className="text-xs text-muted-foreground">Recent Transactions</p>
            <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className={cn("flex items-center justify-between p-3 rounded-xl", tx.type === "credit" ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}
                >
                  <span className="font-medium">{tx.description}</span>
                  <span className="text-sm font-medium">
                    {tx.type === "credit" ? `+₹${tx.amount.toLocaleString("en-IN")}` : `-₹${tx.amount.toLocaleString("en-IN")}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {balance && (
            <div className="mt-4 p-4 glass rounded-xl">
              <h4 className="font-heading text-sm font-semibold mb-2">Add Funds</h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleAddFunds(500)}
                  className={cn("p-3 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors")}
                >
                  ₹500
                </button>
                <button
                  onClick={() => handleAddFunds(1000)}
                  className={cn("p-3 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors")}
                >
                  ₹1,000
                </button>
                <button
                  onClick={() => handleAddFunds(2500)}
                  className={cn("p-3 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors")}
                >
                  ₹2,500
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}