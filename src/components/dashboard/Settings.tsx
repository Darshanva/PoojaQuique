"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Preferences {
  notifications: boolean
  theme: "light" | "dark"
  language: string
  emailNotifications: boolean
  smsNotifications: boolean
}

const DEFAULTS: Preferences = {
  notifications: true,
  theme: "light",
  language: "English",
  emailNotifications: true,
  smsNotifications: false,
}

export function Settings({ embedded = false }: { embedded?: boolean } = {}) {
  const { setTheme } = useTheme()
  const [prefs, setPrefs] = React.useState<Preferences>(DEFAULTS)
  const [saved, setSaved] = React.useState(false)

  const update = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleSave = () => {
    try {
      // preferences are session-only until settings API is wired
    } catch {
      /* storage unavailable — preferences still apply for this session */
    }
    setTheme(prefs.theme)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className={embedded ? "" : "max-w-2xl"}>
      {!embedded && <div className="mb-6">
        <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight">Settings</h1>
        <p className="text-[13px] text-muted-foreground mt-1">
          Manage notifications, appearance and language.
        </p>
      </div>}

      {saved ? (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-success/20 bg-success/10 px-4 py-3 text-sm font-medium text-success">
          <Check className="size-4" /> Settings saved.
        </div>
      ) : null}

      <div className="card p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[14px] font-semibold text-foreground">Enable notifications</p>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              Booking updates, offers and reminders.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs.notifications}
            aria-label="Enable notifications"
            onClick={() => update("notifications", !prefs.notifications)}
            className={`w-11 h-6 rounded-full relative transition ${
              prefs.notifications ? "bg-primary" : "bg-muted"
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition ${
                prefs.notifications ? "right-0.5" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <div className="pt-5 border-t border-line">
          <p className="text-[14px] font-semibold text-foreground mb-3">Appearance</p>
          <div className="inline-flex p-1 rounded-xl bg-muted" role="radiogroup" aria-label="Theme">
            {(["light", "dark"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={prefs.theme === mode}
                onClick={() => update("theme", mode)}
                className={`px-4 py-2 rounded-lg text-[13px] font-semibold capitalize transition ${
                  prefs.theme === mode
                    ? "bg-surface text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                {mode} mode
              </button>
            ))}
          </div>
        </div>

        <div className="pt-5 border-t border-line">
          <label className="block">
            <span className="text-[14px] font-semibold text-foreground">Language</span>
            <select
              value={prefs.language}
              onChange={(e) => update("language", e.target.value)}
              className="mt-2 w-full h-10 px-3 rounded-xl border border-line bg-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {["English", "Hindi", "Tamil", "Bengali"].map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="pt-5 border-t border-line space-y-3">
          {(
            [
              ["emailNotifications", "Email notifications", "Receive updates by email."],
              ["smsNotifications", "SMS notifications", "Receive updates by SMS."],
            ] as const
          ).map(([key, label, hint]) => (
            <label key={key} className="flex items-start justify-between gap-4 cursor-pointer">
              <span>
                <span className="block text-[14px] font-semibold text-foreground">{label}</span>
                <span className="block text-[12px] text-muted-foreground mt-0.5">{hint}</span>
              </span>
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={(e) => update(key, e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-line text-primary focus:ring-primary"
              />
            </label>
          ))}
        </div>

        <div className="pt-5 border-t border-line">
          <Button onClick={handleSave} className="w-full">
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )
}
