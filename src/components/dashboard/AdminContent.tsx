"use client"

import * as React from "react"
import { toast } from "@/lib/toast-store"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Palette } from "lucide-react"

export { AdminContent as Content }
export function AdminContent() {
  const [pages, setPages] = React.useState<Array<{
    id: string
    title: string
    slug: string
    status: "draft" | "published" | "archived"
    views: number
  }>>([
    { id: "1", title: "Home Page", slug: "/", status: "published", views: 12547 },
    { id: "2", title: "Service: Ganesh Puja", slug: "/services/ganesh-puja", status: "published", views: 8923 },
    { id: "3", title: "Blog: Importance of Muhurtha", slug: "/blog/muhurtha", status: "published", views: 4521 },
    { id: "4", title: "About Us", slug: "/about", status: "published", views: 6782 },
    { id: "5", title: "Service: Wedding Ceremony", slug: "/services/wedding", status: "published", views: 11234 },
    { id: "6", title: "Service: Griha Pravesh", slug: "/services/griha-pravesh", status: "draft", views: 1256 },
  ])

  const [contentItems, setContentItems] = React.useState<Array<{
    id: string
    title: string
    type: "article" | "video" | "image"
    status: "draft" | "published" | "archived"
    author: string
    publishedAt: string
  }>>([
    { id: "1", title: "5 Benefits of Ganesh Puja", type: "article", status: "published", author: "PujaQuick Team", publishedAt: "2026-11-20" },
    { id: "2", title: "How to Choose the Right Pujari", type: "article", status: "published", author: "Admin", publishedAt: "2026-11-18" },
    { id: "3", title: "Wedding Ceremony Planning Checklist", type: "article", status: "draft", author: "Admin", publishedAt: "2026-11-15" },
  ])

  const toggleStatus = (id: string, type: "page" | "content") => {
    if (type === "page") {
      setPages(prev => prev.map(p => p.id === id ? { ...p, status: p.status === "published" ? "draft" : "published" } : p))
    } else {
      setContentItems(prev => prev.map(c => c.id === id ? { ...c, status: c.status === "published" ? "draft" : "published" } : c))
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 mb-8 shadow-soft">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-xl font-bold">Content Management</h3>
          <Button variant="outline" size="sm" onClick={() => toast.info("Select a page below to change its published state.")}><Palette className="size-4 mr-2" /> Add Content</Button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div>
            <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Pages</h4>
            <div className="space-y-3">
              {pages.map((page) => (
                <div
                  key={page.id}
                  className={cn(
                    "glass p-3 rounded-xl border border-border hover:border-primary/30 transition-colors",
                    page.status === "published" ? "bg-primary/10" : page.status === "draft" ? "bg-warning/10" : "bg-canvas"
                  )}
                >
                  <div className="flex items-between justify-between">
                    <span className="font-medium">{page.title}</span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        page.status === "published" ? "text-success" : page.status === "draft" ? "text-warning" : "text-muted-foreground"
                      )}
                    >
                      {page.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{page.views} views</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleStatus(page.id, "page")}
                  >
                    {page.status === "published" ? "Unpublish" : "Publish"}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Articles</h4>
            <div className="space-y-3">
              {contentItems.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "glass p-3 rounded-xl border border-border hover:border-primary/30 transition-colors",
                    item.status === "published" ? "bg-primary/10" : item.status === "draft" ? "bg-warning/10" : "bg-canvas"
                  )}
                >
                  <div className="flex items-between justify-between">
                    <span className="font-medium">{item.title}</span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        item.status === "published" ? "text-success" : item.status === "draft" ? "text-warning" : "text-muted-foreground"
                      )}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{item.author} • {item.publishedAt}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleStatus(item.id, "content")}
                  >
                    {item.status === "published" ? "Unpublish" : "Publish"}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}