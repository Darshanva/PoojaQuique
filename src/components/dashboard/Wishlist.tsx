"use client"

import * as React from "react"
import Link from "next/link"
import { Heart, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useWishlistStore } from "@/lib/wishlist-store"

export function Wishlist({ embedded = false }: { embedded?: boolean } = {}) {
  const { items, addNext, removeItem } = useWishlistStore()
  const [notice, setNotice] = React.useState<string | null>(null)

  const handleAdd = () => {
    const added = addNext()
    setNotice(
      added
        ? `${added.ceremony} added to your wishlist.`
        : "Every available ceremony is already in your wishlist."
    )
    window.setTimeout(() => setNotice(null), 3000)
  }

  const handleRemove = (id: string, name: string) => {
    removeItem(id)
    setNotice(`${name} removed from your wishlist.`)
    window.setTimeout(() => setNotice(null), 3000)
  }

  return (
    <div className={embedded ? "" : "max-w-4xl"}>
      <div className={embedded ? "flex flex-wrap items-center justify-between gap-3 mb-3" : "flex flex-wrap items-end justify-between gap-4 mb-6"}>
        <div>
          {!embedded && <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Wishlist</h1>}
          <p className="text-[12px] text-muted-foreground">
            {items.length} saved {items.length === 1 ? "ceremony" : "ceremonies"}
          </p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="size-4 mr-2" /> Add to Wishlist
        </Button>
      </div>

      {notice ? (
        <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
          {notice}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="card p-10 text-center">
          <Heart className="size-7 mx-auto mb-3 text-muted-foreground" />
          <p className="font-semibold text-foreground">No items in your wishlist</p>
          <p className="text-sm text-muted-foreground mt-1">
            Save ceremonies you love and book them anytime.
          </p>
          <Button onClick={handleAdd} className="mt-4">
            <Plus className="size-4 mr-2" /> Add your first ceremony
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-danger/10 text-danger grid place-items-center shrink-0">
                    <Heart className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{item.ceremony}</p>
                    <p className="text-[12px] text-muted-foreground truncate">by {item.pujari}</p>
                  </div>
                </div>
                <p className="font-extrabold text-primary shrink-0">
                  ₹{item.price.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-line">
                <span className="text-[11px] text-muted-foreground">Added {item.addedDate}</span>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/booking?service=${encodeURIComponent(item.ceremony)}`}
                    className="text-[12px] font-semibold text-primary hover:underline"
                  >
                    Book now
                  </Link>
                  <button
                    onClick={() => handleRemove(item.id, item.ceremony)}
                    className="text-[12px] font-semibold text-danger hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
