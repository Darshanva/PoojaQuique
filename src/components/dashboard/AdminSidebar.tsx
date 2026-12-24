"use client"

import * as React from "react"
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  CreditCard,
  FileText,
  ScrollText,
  Settings as SettingsIcon,
  ShieldAlert,
  Users,
} from "lucide-react"
import { DashboardSidebar, type DashboardNavItem } from "@/components/dashboard/DashboardSidebar"

const items: DashboardNavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: <ClipboardList className="size-4" /> },
  { href: "/dashboard/admin/users", label: "Users", icon: <Users className="size-4" /> },
  { href: "/dashboard/admin/pujaris", label: "Pujaris", icon: <Users className="size-4" /> },
  { href: "/dashboard/admin/bookings", label: "Bookings", icon: <CalendarDays className="size-4" /> },
  { href: "/dashboard/admin/payments", label: "Payments", icon: <CreditCard className="size-4" /> },
  { href: "/dashboard/admin/disputes", label: "Disputes", icon: <ShieldAlert className="size-4" /> },
  { href: "/dashboard/admin/fraud", label: "Fraud", icon: <ShieldAlert className="size-4" /> },
  { href: "/dashboard/admin/reports", label: "Reports", icon: <BarChart3 className="size-4" /> },
  { href: "/dashboard/admin/content", label: "Content", icon: <FileText className="size-4" /> },
  { href: "/dashboard/admin/settings", label: "Settings", icon: <SettingsIcon className="size-4" /> },
  { href: "/dashboard/admin/audit", label: "Audit Log", icon: <ScrollText className="size-4" /> },
]

export function AdminSidebar() {
  return (
    <DashboardSidebar
      portalLabel="Admin console"
      items={items}
      footer={
        <div className="rounded-xl border border-white/15 bg-white/10 p-4 text-sidebar-accent-foreground">
          <p className="text-[13px] font-semibold">Enterprise controls</p>
          <p className="text-[11px] text-white/70 mt-0.5">All systems monitored</p>
        </div>
      }
    />
  )
}
