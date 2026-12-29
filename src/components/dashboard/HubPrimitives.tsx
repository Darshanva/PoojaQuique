"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/** Deep-linkable section wrapper with compact rhythm for consolidated pages. */
export function HubSection({
  id,
  title,
  subtitle,
  action,
  children,
  className,
}: {
  id: string
  title: string
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section id={id} className={cn("scroll-mt-24", className)} aria-labelledby={`${id}-heading`}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <h2
            id={`${id}-heading`}
            className="font-heading text-[18px] font-bold tracking-tight text-foreground sm:text-[20px]"
          >
            {title}
          </h2>
          {subtitle ? <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p> : null}
        </div>
        {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      </div>
      {children}
    </section>
  )
}

/** Compact financial/summary KPI card used at the top of merged pages. */
export function HubKpi({
  label,
  value,
  hint,
  tone = "default",
  icon,
}: {
  label: string
  value: string
  hint?: string
  tone?: "default" | "success" | "warning" | "premium" | "primary"
  icon?: React.ReactNode
}) {
  const toneClass = {
    default: "text-foreground",
    success: "text-success",
    warning: "text-warning",
    premium: "text-premium",
    primary: "text-primary",
  }[tone]
  return (
    <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4 shadow-soft min-w-0">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10.5px] font-bold uppercase leading-snug tracking-[0.1em] text-muted-foreground">
          {label}
        </p>
        {icon ? <span className={cn("shrink-0 opacity-85", toneClass)}>{icon}</span> : null}
      </div>
      <p className={cn("mt-1.5 font-heading text-[22px] font-bold leading-tight break-words sm:text-[26px]", toneClass)}>
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

/** Ensures /path#section deep links scroll reliably after client navigation. */
export function HashScroll() {
  React.useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash
      if (!hash || hash.length < 2) return
      let id = hash.slice(1)
      try {
        id = decodeURIComponent(id)
      } catch {
        /* keep raw hash */
      }
      const el = document.getElementById(id)
      if (el) window.requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }))
    }
    scrollToHash()
    window.addEventListener("hashchange", scrollToHash)
    return () => window.removeEventListener("hashchange", scrollToHash)
  }, [])
  return null
}

/** Inline sub-heading used inside compact two-column section grids. */
export function HubSubheading({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-heading text-[15px] font-semibold text-foreground">{title}</h3>
      {action}
    </div>
  )
}
