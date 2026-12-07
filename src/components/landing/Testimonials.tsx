"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react"
import { cn } from "@/lib/utils"
import { toneText, toneTint } from "@/lib/tone"

type Testimonial = { id: number; name: string; location: string; service: string; rating: number; text: string; avatar: string; verified: boolean }

function getItemsPerView(width: number) {
  return width >= 1024 ? 3 : width >= 768 ? 2 : 1
}

export function Testimonials() {
  const [testimonials, setTestimonials] = React.useState<Testimonial[]>([])
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [autoPlay, setAutoPlay] = React.useState(true)
  const [itemsPerView, setItemsPerView] = React.useState(3)

  React.useEffect(() => {
    let cancelled = false
    fetch("/api/reviews", { cache: "no-store" })
      .then(async (r) => r.json())
      .then((d: { reviews?: Array<Record<string, unknown>> }) => {
        if (cancelled || !Array.isArray(d.reviews)) return
        setTestimonials(d.reviews.slice(0, 9).map((r, i) => {
          const name = String((r.user as { name?: string } | undefined)?.name || "Devotee")
          return { id: i + 1, name, location: "", service: "Puja Service", rating: Number(r.rating || 5), text: String(r.comment || ""), avatar: name.split(" ").map((n) => n[0]).slice(0, 2).join(""), verified: true }
        }).filter((t) => t.text))
      })
      .catch(() => null)
    return () => { cancelled = true }
  }, [])

  React.useEffect(() => {
    const updateItemsPerView = () => setItemsPerView(getItemsPerView(window.innerWidth))
    updateItemsPerView()
    window.addEventListener("resize", updateItemsPerView)
    return () => window.removeEventListener("resize", updateItemsPerView)
  }, [])

  React.useEffect(() => {
    if (!autoPlay || testimonials.length === 0) return
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [autoPlay, testimonials.length])

  const handleMouseEnter = () => setAutoPlay(false)
  const handleMouseLeave = () => setAutoPlay(true)

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }
  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const visibleTestimonials = testimonials.length
    ? Array.from({ length: itemsPerView }, (_, i) => testimonials[(currentIndex + i) % testimonials.length]).filter(Boolean)
    : []

  return (
    <section id="testimonials" className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8">
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20 mb-6 text-sm font-medium text-primary">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Loved by our devotees
          </span>
          <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-4">
            <span className="text-foreground">Real Stories,</span>{" "}
            <span className="text-primary">Divine Experiences</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Hear from families who experienced the PujaQuick difference — instant booking, verified Pujaris, and ceremonies that touch the soul.
          </p>
        </motion.div>

        {/* Carousel */}
        <div
          className="relative"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className="flex gap-6 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                className={cn(
                  "flex gap-6 transition-transform duration-500 ease-out",
                  "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                )}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
              >
                {visibleTestimonials.map((testimonial, index) => (
                  <TestimonialCard key={testimonial.id} testimonial={testimonial} index={index} />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation Arrows */}
          <div className="flex justify-center gap-4 mt-10">
            <Button
              variant="glass"
              size="icon"
              onClick={goToPrevious}
              aria-label="Previous testimonial"
              className="hover:shadow-md"
            >
              <ChevronLeft className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              {testimonials.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={cn(
                    "w-2.5 h-2.5 rounded-full transition-all duration-300",
                    index === currentIndex
                      ? "bg-primary shadow-sm w-8"
                      : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  )}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
            <Button
              variant="glass"
              size="icon"
              onClick={goToNext}
              aria-label="Next testimonial"
              className="hover:shadow-md"
            >
              <ChevronRight className="size-5" />
            </Button>
          </div>
        </div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <StatCard value="4.9/5" label="Average Rating" icon={Star} gradient="warning" />
          <StatCard value="50K+" label="Completed Ceremonies" icon={Star} gradient="primary" />
          <StatCard value="98%" label="Satisfaction Rate" icon={Star} gradient="secondary" />
          <StatCard value="24/7" label="Support Available" icon={Star} gradient="success" />
        </motion.div>
      </div>
    </section>
  )
}

function TestimonialCard({ testimonial, index }: { testimonial: Testimonial; index: number }) {
  return (
    <motion.article
      className="group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
    >
      <Card variant="glass-strong" className="h-full group-hover:shadow-md group-hover:border-primary/20 transition-all duration-300">
        <CardContent className="pt-6">
          {/* Quote Icon */}
          <div className="absolute -top-4 -right-4 w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center opacity-50 group-hover:opacity-100 transition-opacity">
            <Quote className="size-8 text-primary" />
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "size-5 fill-current",
                  i < testimonial.rating ? "text-warning" : "text-muted-foreground/30"
                )}
              />
            ))}
            {testimonial.verified && (
              <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-success/10 text-success rounded-full">
                Verified
              </span>
            )}
          </div>

          {/* Text */}
          <p className="text-foreground/90 leading-relaxed mb-6">&ldquo;{testimonial.text}&rdquo;</p>

          {/* Author */}
          <div className="flex items-center gap-4 pt-4 border-t border-border">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center font-heading text-lg font-bold text-white flex-shrink-0">
              {testimonial.avatar}
            </div>
            <div>
              <p className="font-heading text-sm font-semibold text-foreground">{testimonial.name}</p>
              <p className="text-xs text-muted-foreground">{testimonial.location}</p>
              <p className="text-xs text-primary/80 mt-1">{testimonial.service}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.article>
  )
}

function StatCard({ value, label, icon: Icon, gradient }: { value: string; label: string; icon: React.ComponentType<{ className?: string }>; gradient: string }) {
  return (
    <Card variant="glass" className="text-center">
      <CardContent className="pt-6">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4", toneTint(gradient))}>
          <Icon className={cn("size-6", toneText(gradient))} />
        </div>
        <p className="font-heading text-3xl font-bold text-foreground mb-1">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  )
}