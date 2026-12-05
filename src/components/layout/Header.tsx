"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X, Sun, Moon, ShoppingCart, Sparkles, MapPin as MapPinIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"
import { useAuth } from "@/components/auth/AuthProvider"
import { useRouter } from "next/navigation"
import { SERVICE_CITIES } from "@/lib/locations"
import { toast } from "@/lib/toast-store"

const cities = [...SERVICE_CITIES]

const navItems = [
  { label: "Services", href: "/services" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
]

function subscribeCart(onStoreChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key && e.key.startsWith("pujaquick_cart")) onStoreChange()
  }
  window.addEventListener("storage", onStorage)
  return () => window.removeEventListener("storage", onStorage)
}

function getCartSnapshot(): number {
  try {
    const raw = window.localStorage.getItem("pujaquick_cart")
    const items = raw ? JSON.parse(raw) : []
    return Array.isArray(items) ? items.length : 0
  } catch {
    return 0
  }
}

function getCartServerSnapshot(): number {
  return 0
}

export function Header() {
  const [isScrolled, setIsScrolled] = React.useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [city, setCity] = React.useState<string>("Mumbai")
  const cartCount = React.useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot)
  const { theme, setTheme } = useTheme()
  const { user, logout } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem("pujaquick_city")
      if (saved) queueMicrotask(() => setCity(saved))
    } catch {}
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const shell = cn(
    "fixed top-0 left-0 right-0 z-50 transition-all duration-200",
    isScrolled || mobileMenuOpen
      ? "bg-card border-b border-border shadow-sm"
      : "bg-background/80 border-b border-transparent"
  )

  const iconButton =
    "p-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors"

  return (
    <header className={shell}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16 lg:h-[72px]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 z-10" aria-label="PujaQuick Home">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="font-heading text-xl font-bold text-primary-foreground">PQ</span>
            </div>
            <span className="font-heading text-xl font-bold text-foreground hidden sm:block">PujaQuick</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-lg transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2">
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors cursor-pointer">
              <MapPinIcon className="size-4 text-primary" />
              <select
                aria-label="City"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value)
                  try { window.localStorage.setItem("pujaquick_city", e.target.value) } catch {}
                  toast.success(`Showing services near ${e.target.value}.`)
                }}
                className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
              >
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>

            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={iconButton}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>

            <Link href="/booking" className={cn(iconButton, "relative")} aria-label="Cart">
              <ShoppingCart className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-premium text-white text-xs font-bold flex items-center justify-center">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-2 ml-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:inline-flex"
                  onClick={() => {
                    logout()
                    router.push("/")
                  }}
                >
                  Sign Out
                </Button>
                <Button size="sm" asChild>
                  <Link
                    href={
                      user.role === "pujari"
                        ? "/dashboard/pujari"
                        : user.role === "admin"
                          ? "/dashboard/admin"
                          : "/dashboard"
                    }
                  >
                    Dashboard
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/auth/login">Sign In</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/auth/signup">
                    <Sparkles className="size-4 mr-2" />
                    Get Started
                  </Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className={cn(iconButton, "lg:hidden z-10")}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden pb-6 pt-2 border-t border-border mt-1">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-2 mt-4">
              {user ? (
                <>
                  <Button
                    variant="outline"
                    className="w-full justify-center"
                    onClick={() => {
                      logout()
                      setMobileMenuOpen(false)
                      router.push("/")
                    }}
                  >
                    Sign Out
                  </Button>
                  <Button className="w-full justify-center" asChild>
                    <Link
                      href={
                        user.role === "pujari"
                          ? "/dashboard/pujari"
                          : user.role === "admin"
                            ? "/dashboard/admin"
                            : "/dashboard"
                      }
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" className="w-full justify-center" asChild>
                    <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                      Sign In
                    </Link>
                  </Button>
                  <Button className="w-full justify-center" asChild>
                    <Link href="/auth/signup" onClick={() => setMobileMenuOpen(false)}>
                      <Sparkles className="size-4 mr-2" />
                      Get Started
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
