"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ChartBar, Zap, Users, MapPin, Clock, TrendingUp, Settings, Loader2, RefreshCcw } from "lucide-react"

export function Analytics() {
  const [analytics, setAnalytics] = React.useState({
    totalUsers: 2456,
    totalBookings: 8923,
    totalPujaris: 47,
    activeUsersToday: 128,
    revenueThisMonth: 850000,
    growthRate: 12.5,
  })

  const [chartData, setChartData] = React.useState<Array<{
    name: string
    booked: number
    revenue: number
  }>>([
    { name: "Jan", booked: 120, revenue: 450000 },
    { name: "Feb", booked: 98, revenue: 380000 },
    { name: "Mar", booked: 156, revenue: 620000 },
    { name: "Apr", booked: 110, revenue: 480000 },
    { name: "May", booked: 134, revenue: 550000 },
    { name: "Jun", booked: 142, revenue: 580000 },
    { name: "Jul", booked: 167, revenue: 710000 },
    { name: "Aug", booked: 153, revenue: 680000 },
    { name: "Sep", booked: 178, revenue: 750000 },
    { name: "Oct", booked: 165, revenue: 720000 },
    { name: "Nov", booked: 192, revenue: 850000 },
    { name: "Dec", booked: 150, revenue: 650000 },
  ])

  const handleRefresh = () => {
    setAnalytics(prev => ({
      ...prev,
      totalUsers: prev.totalUsers + Math.floor(Math.random() * 100),
      totalBookings: prev.totalBookings + Math.floor(Math.random() * 50),
      activeUsersToday: prev.activeUsersToday + Math.floor(Math.random() * 20),
      revenueThisMonth: prev.revenueThisMonth + Math.floor(Math.random() * 50000),
      growthRate: prev.growthRate + (Math.random() * 2 - 1),
    }))
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-heading text-xl font-bold">Analytics Dashboard</h3>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCcw className="size-4 ml-2" />
            Refresh
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass p-4 rounded-xl">
            <div className="text-3xl font-bold text-primary">2,456</div>
            <p className="text-xs text-muted-foreground mt-1">Total Users</p>
          </div>
          <div className="glass p-4 rounded-xl">
            <div className="text-3xl font-bold text-success">₹8.5L</div>
            <p className="text-xs text-muted-foreground mt-1">Revenue This Month</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass p-4 rounded-xl">
            <div className="text-3xl font-bold text-primary">8,923</div>
            <p className="text-xs text-muted-foreground mt-1">Total Bookings</p>
          </div>
          <div className="glass p-4 rounded-xl">
            <div className="text-3xl font-bold text-secondary">47</div>
            <p className="text-xs text-muted-foreground mt-1">Verified Pujaris</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass p-4 rounded-xl">
            <div className="text-3xl font-bold text-primary">128</div>
            <p className="text-xs text-muted-foreground mt-1">Active Users Today</p>
          </div>
          <div className="glass p-4 rounded-xl">
            <div className="text-3xl font-bold text-warning">12.5</div>
            <p className="text-xs text-muted-foreground mt-1">Growth Rate</p>
          </div>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Monthly Bookings Trend</h4>
          <div className="h-64">
            {/* Chart would go here */}
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              <p>Chart visualization</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}