"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import React from "react"

export function Settings() {
  const [settings, setSettings] = React.useState({
    notifications: true,
    theme: "dark",
    language: "English",
    emailNotifications: true,
    smsNotifications: false,
  })

  const handleSave = () => {
    // Save settings logic
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-2xl border border-border bg-card p-6 mb-8 shadow-soft">
        <h3 className="font-heading text-xl font-bold mb-4">Settings</h3>

        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, notifications: e.target.checked }))
                }
                className="w-4 h-4 rounded border border-input bg-transparent text-primary focus:ring-primary"
              />
              <span className="text-foreground">Enable notifications</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="theme"
                checked={settings.theme === "dark"}
                value="dark"
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, theme: e.target.value as "dark" | "light" }))
                }
                className="w-4 h-4 rounded border border-input bg-transparent text-primary focus:ring-primary"
              />
              <span>Dark Mode</span>
              <input
                type="radio"
                name="theme"
                checked={settings.theme === "light"}
                value="light"
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, theme: e.target.value as "dark" | "light" }))
                }
                className="w-4 h-4 rounded border border-input bg-transparent text-primary focus:ring-primary ml-4"
              />
              <span>Light Mode</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <select
                value={settings.language}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, language: e.target.value }))}
                className="rounded border border-input p-2 focus:border-primary focus:ring-2"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
                <option value="Bengali">Bengali</option>
              </select>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, emailNotifications: e.target.checked }))
                }
                className="w-4 h-4 rounded border border-input bg-transparent text-primary focus:ring-primary"
              />
              <span>Email notifications</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.smsNotifications}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, smsNotifications: e.target.checked }))
                }
                className="w-4 h-4 rounded border border-input bg-transparent text-primary focus:ring-primary"
              />
              <span>SMS notifications</span>
            </label>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border">
          <Button onClick={handleSave} className="w-full">
            Save Changes
          </Button>
        </div>
      </div>
    </motion.div>
  )
}