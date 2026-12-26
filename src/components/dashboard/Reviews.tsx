"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { toast } from "@/lib/toast-store"
import { Star } from "lucide-react"
import { useAuth } from "@/components/auth/AuthProvider"

type ReviewItem = { id: string; userName: string; rating: number; title: string; comment: string; date: string; ceremony: string }
type BookingOption = { id: string; label: string; pujariId: string }

export function Reviews({ embedded = false }: { embedded?: boolean } = {}) {
  const { user } = useAuth()
  const [reviews, setReviews] = React.useState<ReviewItem[]>([])
  const [bookings, setBookings] = React.useState<BookingOption[]>([])
  const [bookingId, setBookingId] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [newReview, setNewReview] = React.useState({ rating: 5, title: "", comment: "" })

  React.useEffect(() => {
    ;(async () => {
      try {
        const reviewsPath = user?.id ? "/api/reviews?userId=" + encodeURIComponent(user.id) : "/api/reviews"
        const [rRes, bRes] = await Promise.all([
          fetch(reviewsPath, { credentials: "include", cache: "no-store" }),
          fetch("/api/bookings", { credentials: "include", cache: "no-store" }),
        ])
        const rData = await rRes.json() as { reviews?: Array<Record<string, unknown>> }
        const bData = await bRes.json() as { bookings?: Array<Record<string, unknown>> }
        setReviews((rData.reviews || []).map((r) => ({
          id: String(r.id),
          userName: String((r.user as { name?: string } | undefined)?.name || user?.name || "You"),
          rating: Number(r.rating || 5),
          title: "Review",
          comment: String(r.comment || ""),
          date: String(r.createdAt || "").slice(0,10),
          ceremony: "Puja Service",
        })))
        const completed = (bData.bookings || []).filter((b) => String(b.status || "").toLowerCase() === "completed")
        const opts = completed.map((b) => ({ id: String(b.id), pujariId: String(b.pujariId || ""), label: String((b.notes || (b.service as {name?:string} | undefined)?.name || "Puja")) + " - " + String(b.scheduledTime || "").slice(0,10) }))
        setBookings(opts)
        // Deep link from Bookings "Review" button: /dashboard/rewards-reviews?bookingId=<id>
        const wanted = new URLSearchParams(window.location.search).get("bookingId")
        if (wanted && opts.some((o) => o.id === wanted)) setBookingId(wanted)
        else if (opts[0]) setBookingId(opts[0].id)
      } catch {}
      finally { setLoading(false) }
    })()
  }, [user])

  const handleSubmit = async () => {
    if (!newReview.comment.trim()) { toast.error("Please write a comment before submitting."); return }
    const selected = bookings.find((b) => b.id === bookingId)
    if (!selected) { toast.error("Select a completed booking to review."); return }
    try {
      const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ rating: newReview.rating, comment: newReview.comment, title: newReview.title, bookingId: selected.id, pujariId: selected.pujariId }) })
      const data = await res.json().catch(() => null) as { review?: { id?: string }; error?: { message?: string } } | null
      if (!res.ok) { toast.error(data?.error?.message || "Could not submit review."); return }
      const item: ReviewItem = { id: String(data?.review?.id || "r_" + Date.now()), userName: "You", rating: newReview.rating, title: newReview.title || "My Review", comment: newReview.comment, date: new Date().toISOString().slice(0,10), ceremony: selected.label }
      setReviews((prev) => [item, ...prev])
      setNewReview({ rating: 5, title: "", comment: "" })
      toast.success("Review submitted successfully.")
    } catch {
      toast.error("Could not submit review.")
    }
  }

  return (
    <div     className="animate-in fade-in duration-300">
      <div className={cn("rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-soft", !embedded && "mb-8")}>
        <div className={cn("flex items-center justify-between", embedded ? "mb-3 justify-end" : "mb-6")}>
          {!embedded && <h3 className="font-heading text-xl font-bold">Reviews & Ratings</h3>}
          <Button variant="outline" size="sm" onClick={() => document.getElementById("review-form")?.scrollIntoView({ behavior: "smooth" })}><Star className="size-4 mr-2" /> Write Review</Button>
        </div>

        {loading ? <p className="text-sm text-muted-foreground">Loading reviews...</p> : (
          <div className="space-y-5">
            {reviews.map((review) => (
              <div key={review.id} className={cn("glass p-4 rounded-xl border border-border hover:border-primary/30 transition-colors")}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0">
                    {review.userName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-foreground">{review.userName}</p>
                      <span className="text-xs text-muted-foreground">{review.date}{review.ceremony ? " ? " + review.ceremony : ""}</span>
                    </div>
                    <div className="flex gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={cn("size-3.5", review.rating >= i ? "fill-warning text-warning" : "fill-border text-border")} />)}
                    </div>
                    <p className="font-medium text-sm text-foreground mt-2">{review.title}</p>
                    <p className="mt-1 line-clamp-4 text-sm text-muted-foreground">{review.comment}</p>
                  </div>
                </div>
              </div>
            ))}
            {reviews.length === 0 ? <div className="p-8 text-center text-muted-foreground"><Star className="size-6 mb-3 opacity-50 mx-auto" /><p>No reviews yet</p><p className="text-sm">Be the first to review a ceremony</p></div> : null}
          </div>
        )}

        <div id="review-form" className="mt-8 pt-6 border-t border-border">
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Add Your Review</h4>
          <label className="block mb-3">
            <span className="text-sm font-medium text-foreground">Completed booking</span>
            <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} className="mt-1.5 w-full glass p-3 rounded-xl border border-border text-sm">
              <option value="">Select a completed booking</option>
              {bookings.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </label>
          <div className="flex gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} onClick={() => setNewReview((prev) => ({ ...prev, rating: i }))} className={cn("inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors", newReview.rating >= i ? "bg-primary/20" : "")}>
                <Star className={cn("size-4", newReview.rating >= i ? "fill-warning text-warning" : "")} />
              </button>
            ))}
          </div>
          <input value={newReview.title} onChange={(e) => setNewReview((p) => ({ ...p, title: e.target.value }))} placeholder="Review title (optional)" className="w-full glass p-3 rounded-xl border border-border mb-3 text-sm" />
          <textarea value={newReview.comment} onChange={(e) => setNewReview((p) => ({ ...p, comment: e.target.value }))} placeholder="Share your experience with the pujari and ceremony..." rows={3} className="w-full glass p-3 rounded-xl border border-border resize-none focus-visible:ring-ring focus-visible:ring-2" />
          <Button onClick={() => void handleSubmit()} className="mt-4 w-full shadow-sm">Submit Review</Button>
        </div>
      </div>
    </div>
  )
}
