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
  ShieldCheck,
  Users,
} from "lucide-react"
import { DashboardSidebar, type DashboardNavItem } from "@/components/dashboard/DashboardSidebar"
import { adminSecondary } from "@/components/dashboard/nav-config"

const items: DashboardNavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: <ClipboardList className="size-4" /> },
  { href: "/dashboard/admin/users", label: "Users", icon: <Users className="size-4" /> },
  { href: "/dashboard/admin/pujaris", label: "Pujaris", icon: <ShieldCheck className="size-4" /> },
  { href: "/dashboard/admin/bookings", label: "Bookings", icon: <CalendarDays className="size-4" /> },
  { href: "/dashboard/admin/payments", label: "Payments", icon: <CreditCard className="size-4" /> },
  { href: "/dashboard/admin/disputes", label: "Disputes", icon: <ShieldAlert className="size-4" />, group: "account" },
  { href: "/dashboard/admin/fraud", label: "Fraud", icon: <ShieldAlert className="size-4" />, group: "account" },
  { href: "/dashboard/admin/reports", label: "Reports", icon: <BarChart3 className="size-4" />, group: "account" },
  { href: "/dashboard/admin/content", label: "Content", icon: <FileText className="size-4" />, group: "account" },
  { href: "/dashboard/admin/settings", label: "Settings", icon: <SettingsIcon className="size-4" />, group: "account" },
  { href: "/dashboard/admin/audit", label: "Audit Log", icon: <ScrollText className="size-4" />, group: "account" },
]

export function AdminSidebar() {
  return (
    <DashboardSidebar
      portalLabel="Admin console"
      items={items}
      drawerItems={adminSecondary()}
      footer={
        <div className="relative overflow-hidden rounded-2xl border border-[#D4A853]/30 bg-[#1D2916]/70 p-4 text-[#FFF8F0]">
          <div aria-hidden="true" className="absolute -right-6 -top-6 size-20 rounded-full bg-[#FFB16E]/15 blur-xl" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4A853]">Governance</p>
              <ShieldCheck className="size-4 text-[#D4A853]" />
            </div>
            <p className="mt-1 font-heading text-[17px] font-semibold leading-tight">Enterprise controls</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#F5D7BA]/75">All systems monitored</p>
          </div>
        </div>
      }
    />
  )
}
