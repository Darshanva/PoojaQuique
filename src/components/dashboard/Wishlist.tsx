"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Heart, Star, Loader2, Bookmark, ClipboardList } from "lucide-react"

export function Wishlist() {
  const [isLoading] = React.useState(false)
  const [wishlist, setWishlist] = React.useState<Array<{
    id: string
    name: string
    pujari: string
    ceremony: string
    price: number
    addedDate: string
  }>>([])

  const removeFromWishlist = (id: string) => {
    setWishlist(prev => prev.filter(item => item.id !== id))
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
          <h3 className="font-heading text-xl font-bold">Wishlist</h3>
          <Button variant="outline" size="sm">
            <Heart className="size-4 mr-2" /> Add to Wishlist
          </Button>
        </div>

        {isLoading ? (
          <div className="p-4 glass rounded-xl">
            <Loader2 className="size-4 mx-auto mb-2" />
            <span className="text-sm text-muted-foreground">Loading wishlist...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {wishlist.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Heart className="size-6 mb-3 opacity-50" />
                <p>No items in your wishlist</p>
                <p className="text-sm">Book your desired ceremonies and add them to your wishlist</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {wishlist.map((item) => (
                  <div
                    key={item.id}
                    className={cn("glass p-4 rounded-xl border border-border hover:border-primary/30 transition-colors")}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Heart className="size-4 text-danger" />
                      <div>
                        <p className="font-medium text-foreground">{item.ceremony}</p>
                        <p className="text-sm text-muted-foreground">by {item.pujari}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-lg font-bold text-primary">₹{item.price.toLocaleString("en-IN")}</p>
                      <button
                        onClick={() => removeFromWishlist(item.id)}
                        className="mt-2 text-xs text-primary hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-border">
              <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Book from Wishlist</h4>
              <p className="text-sm text-muted-foreground">
                Quickly book your saved ceremonies without re-searching
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-border">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Book from Wishlist</h4>
          <p className="text-sm text-muted-foreground">
            Quickly book your saved ceremonies without re-searching
          </p>
        </div>
      </div>
    </motion.div>
  )
}