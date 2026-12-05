"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  CalendarX2,
  BellOff,
  MessageSquareOff,
  SearchX,
  StarOff,
  Wallet,
  PackageOpen,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"

const ICONS: Record<string, LucideIcon> = {
  bookings: CalendarX2,
  notifications: BellOff,
  messages: MessageSquareOff,
  search: SearchX,
  reviews: StarOff,
  wallet: Wallet,
  services: PackageOpen,
  default: PackageOpen,
}

export interface EmptyStateProps {
  type?:
    | "bookings"
    | "notifications"
    | "messages"
    | "search"
    | "reviews"
    | "wallet"
    | "services"
    | "default"
  title?: string
  description?: string
  actionLabel?: string
  actionHref?: string
  onAction?: () => void
  className?: string
}

const DEFAULTS: Record<
  NonNullable<EmptyStateProps["type"]>,
  { title: string; description: string; actionLabel?: string; actionHref?: string }
> = {
  bookings: {
    title: "No bookings yet",
    description: "When you book a ceremony, it will show up here with status and details.",
    actionLabel: "Book a Puja",
    actionHref: "/services",
  },
  notifications: {
    title: "No notifications",
    description: "You're all caught up. Booking updates and messages will appear here.",
  },
  messages: {
    title: "No messages",
    description: "Chat with your Pujari after a booking is confirmed.",
  },
  search: {
    title: "No results found",
    description: "Try a different city, ceremony, or clear filters to see more Pujaris.",
    actionLabel: "Clear filters",
    actionHref: "/search",
  },
  reviews: {
    title: "No reviews yet",
    description: "Reviews from devotees will appear here after completed ceremonies.",
  },
  wallet: {
    title: "No wallet activity",
    description: "Credits, refunds, and payments will be listed here.",
  },
  services: {
    title: "No services listed",
    description: "Add the ceremonies you offer so devotees can find and book you.",
  },
  default: {
    title: "Nothing here yet",
    description: "Check back soon or explore services to get started.",
    actionLabel: "Explore services",
    actionHref: "/services",
  },
}

export function EmptyState({
  type = "default",
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  const defaults = DEFAULTS[type]
  const Icon = ICONS[type] ?? ICONS.default
  const finalTitle = title ?? defaults.title
  const finalDescription = description ?? defaults.description
  const finalActionLabel = actionLabel ?? defaults.actionLabel
  const finalHref = actionHref ?? defaults.actionHref

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12",
        className
      )}
      role="status"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-7 w-7" aria-hidden />
      </div>
      <h3 className="font-heading text-lg font-semibold text-foreground">
        {finalTitle}
      </h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        {finalDescription}
      </p>
      {(finalActionLabel && finalHref) || onAction ? (
        <div className="mt-6">
          {onAction ? (
            <Button type="button" onClick={onAction}>
              {finalActionLabel}
            </Button>
          ) : finalHref ? (
            <Button asChild>
              <Link href={finalHref}>{finalActionLabel}</Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
