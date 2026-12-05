"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { toast } from "@/lib/toast-store"
import { Star, Loader2 } from "lucide-react"

export function Reviews() {
  const [reviews, setReviews] = React.useState<Array<{
    id: string
    userName: string
    rating: number
    title: string
    comment: string
    date: string
    ceremony: string
    pujariPhoto: string
  }>>([
    { id: "1", userName: "Sunita Sharma", rating: 5, title: "Excellent Service", comment: "The pandit was punctual and the ceremony was so spiritual. My family felt truly blessed.", date: "2026-11-20", ceremony: "Ganesh Puja", pujariPhoto: "/images/pujari1.jpg" },
    { id: "2", userName: "Karan Patel", rating: 4.8, title: "Highly Recommended", comment: "Professional and knowledgeable pandit. Explained all rituals clearly. Will book again!", date: "2026-11-22", ceremony: "Wedding Ceremony", pujariPhoto: "/images/pujari2.jpg" },
    { id: "3", userName: "Anita Singh", rating: 5, title: "Spiritual Experience", comment: "The best pandit I've ever worked with. Very authentic and devoted. My family had a wonderful experience.", date: "2026-11-25", ceremony: "Lakshmi Puja", pujariPhoto: "/images/pujari3.jpg" },
  ])

  const [isLoading] = React.useState(false)
  const [newReview, setNewReview] = React.useState({
    rating: 5,
    title: "",
    comment: "",
  })

  const handleSubmit = () => {
    if (!newReview.comment.trim()) { toast.error("Please write a comment before submitting."); return }
    const item = { id: `r_${Date.now()}`, userName: "You", rating: newReview.rating, title: newReview.title || "My Review", comment: newReview.comment, date: new Date().toISOString().slice(0,10), ceremony: "Ceremony", pujariPhoto: "" }
    setReviews(prev => [item, ...prev])
    setNewReview({ rating: 5, title: "", comment: "" })
    toast.success("Review submitted successfully.")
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
          <h3 className="font-heading text-xl font-bold">Reviews & Ratings</h3>
          <Button variant="outline" size="sm" onClick={() => document.getElementById("review-form")?.scrollIntoView({ behavior: "smooth" })}><Star className="size-4 mr-2" /> Write Review</Button>
        </div>

        {isLoading ? (
          <div className="p-4 glass rounded-xl">
            <Loader2 className="size-4 mx-auto mb-2" />
            <span className="text-sm text-muted-foreground">Loading reviews...</span>
          </div>
        ) : (
          <div className="space-y-5">
            {reviews.map((review) => (
              <div
                key={review.id}
                className={cn("glass p-4 rounded-xl border border-border hover:border-primary/30 transition-colors")}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0">
                    {review.userName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-foreground">{review.userName}</p>
                      <span className="text-xs text-muted-foreground">{review.date} • {review.ceremony}</span>
                    </div>
                    <div className="flex gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={cn(
                            "size-3.5 fill-warning text-warning",
                            review.rating >= i ? "fill-warning" : "fill-border text-border"
                          )}
                        />
                      ))}
                    </div>
                    <p className="font-medium text-sm text-foreground mt-2">{review.title}</p>
                    <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                  </div>
                </div>
              </div>
            ))}

            {reviews.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Star className="size-6 mb-3 opacity-50" />
                <p>No reviews yet</p>
                <p className="text-sm">Be the first to review a ceremony</p>
              </div>
            ) : null}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-border">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Add Your Review</h4>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                onClick={() => setNewReview(prev => ({ ...prev, rating: i }))}
                className={cn(
                  "p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors",
                  newReview.rating >= i ? "bg-primary/20" : ""
                )}
              >
                <Star className="size-4" />
              </button>
            ))}
          </div>
          <textarea
            placeholder="Share your experience with the pujari and ceremony..."
            rows={3}
            className="mt-3 w-full glass p-3 rounded-xl border border-border resize-none focus-visible:ring-ring focus-visible:ring-2"
          />
          <Button onClick={handleSubmit} className="mt-4 w-full shadow-sm">
            Submit Review
          </Button>
        </div>
      </div>
    </motion.div>
  )
}