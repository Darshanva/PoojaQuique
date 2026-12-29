"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Menu, X, Sun, Moon, ShoppingCart, MapPin as MapPinIcon, Flame } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"
import { useAuth } from "@/components/auth/AuthProvider"
import { useRouter } from "next/navigation"
import { SERVICE_CITIES } from "@/lib/locations"
import { toast } from "@/lib/toast-store"
import { Foliage } from "@/components/ui/foliage"
import { BackButton } from "@/components/ui/BackButton"

const cities = [...SERVICE_CITIES]

/** Reference navigation */
const navItems = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Find Pujaris", href: "/search" },
  { label: "Muhurtham", href: "/muhurtham" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

const CART_KEY = "pujaquick_cart"
const CITY_KEY = "pujaquick_city"

function subscribeCart(onStoreChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key && e.key.startsWith(CART_KEY)) onStoreChange()
  }
  window.addEventListener("storage", onStorage)
  return () => window.removeEventListener("storage", onStorage)
}

function getCartSnapshot(): number {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(CART_KEY) : null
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
  const pathname = usePathname()

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CITY_KEY)
      if (saved) queueMicrotask(() => setCity(saved))
    } catch {}
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close mobile menu on desktop resize / Escape, and lock body scroll while open
  React.useEffect(() => {
    if (!mobileMenuOpen) return
    const onResize = () => { if (window.innerWidth >= 1024) setMobileMenuOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileMenuOpen(false) }
    window.addEventListener("resize", onResize)
    window.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("resize", onResize)
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [mobileMenuOpen])

  const shell = cn(
    "fixed top-0 left-0 right-0 z-50 transition-all duration-200 border-b",
    isScrolled || mobileMenuOpen
      ? "border-[#D4A853]/30 bg-[linear-gradient(180deg,#2C3B23_0%,#25351F_100%)] shadow-[0_14px_34px_-22px_rgba(28,38,21,0.9)]"
      : "border-[#D4A853]/20 bg-[linear-gradient(180deg,#303D25_0%,#25351F_100%)]"
  )

  const iconButton =
    "inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl border border-white/12 bg-white/[0.06] text-[#F5D7BA] hover:bg-white/[0.12] hover:text-[#FFF8F0] transition-colors"

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`))

  const changeCity = (value: string) => {
    setCity(value)
    try {
      window.localStorage.setItem(CITY_KEY, value)
    } catch {}
    toast.success(`Showing services near ${value}.`)
  }

  return (
    <header className={shell}>
      {/* Reference foliage tucked into the nav bar's top-left corner */}
      <Foliage side="left" className="z-0 h-16 lg:h-[72px]" />
      <nav className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16 lg:h-[72px]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 z-10" aria-label="PujaQuick Home">
            <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#FBE7BE] via-[#E7C57C] to-[#C3933F] text-[#25351F] shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6)] ring-1 ring-white/40">
              <Flame className="size-5" strokeWidth={1.9} />
            </span>
            <span className="font-heading text-lg sm:text-xl font-bold text-[#FFF8F0] hidden min-[400px]:block">
              PujaQuick
            </span>
          </Link>

          {/* Universal back navigation on all public pages except the landing page */}
          {pathname !== "/" && (
            <BackButton variant="glass" className="hidden shrink-0 min-w-11 px-2.5 sm:px-4 md:inline-flex" />
          )}

          {/* Tablet + Desktop Navigation (hidden below lg so the tablet header never overflows) */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-white/[0.10] font-semibold text-[#FFF8F0]"
                    : "text-[#F5D7BA]/85 hover:bg-white/[0.08] hover:text-[#FFF8F0]"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2">
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/12 bg-white/[0.06] text-sm font-medium text-[#F5D7BA] hover:bg-white/[0.1] transition-colors cursor-pointer">
              <MapPinIcon className="size-4 text-[#FFB16E]" />
              <select
                aria-label="City"
                value={city}
                onChange={(e) => changeCity(e.target.value)}
                className="bg-transparent text-sm font-medium text-[#FFF8F0] focus:outline-none cursor-pointer [&>option]:text-foreground"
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
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#C97858] text-[#FFF8F0] text-xs font-bold flex items-center justify-center ring-2 ring-[#25351F]">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-2 ml-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:inline-flex text-[#F5D7BA] hover:bg-white/[0.08] hover:text-[#FFF8F0]"
                  onClick={() => {
                    logout()
                    router.push("/")
                  }}
                >
                  Sign Out
                </Button>
                <Button
                  size="sm"
                  asChild
                  className="rounded-full bg-[#FFF2E5] px-5 font-semibold text-[#25351F] shadow-sm hover:bg-white"
                >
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
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="rounded-full border-[#F5D7BA]/45 bg-transparent px-5 font-semibold text-[#FFF8F0] hover:bg-white/[0.1] hover:text-[#FFF8F0]"
                >
                  <Link href="/auth/login">Login</Link>
                </Button>
                <Button
                  size="sm"
                  asChild
                  className="rounded-full bg-[#FFF2E5] px-5 font-semibold text-[#25351F] shadow-sm hover:bg-white"
                >
                  <Link href="/auth/signup">Sign Up</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Quick actions (mobile / tablet) + Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={iconButton}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>
            <Link href="/booking" className={cn(iconButton, "relative")} aria-label="Cart" onClick={() => setMobileMenuOpen(false)}>
              <ShoppingCart className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#C97858] text-[#FFF8F0] text-xs font-bold flex items-center justify-center ring-2 ring-[#25351F]">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>
            <button
              className={cn(iconButton, "z-10")}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
            >
              {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-menu"
            className="lg:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain pb-safe pb-6 pt-2 border-t border-[#D4A853]/25 mt-1"
          >
            <label className="mb-3 flex min-h-11 items-center gap-2 px-3 py-2 rounded-xl border border-white/12 bg-white/[0.06] text-sm font-medium text-[#F5D7BA]">
              <MapPinIcon className="size-4 shrink-0 text-[#FFB16E]" />
              <span className="text-[#F5D7BA]/70">City</span>
              <select
                aria-label="City"
                value={city}
                onChange={(e) => changeCity(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-base sm:text-sm font-medium text-[#FFF8F0] focus:outline-none cursor-pointer [&>option]:text-foreground"
              >
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "px-3 py-3 rounded-xl text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-white/[0.10] font-semibold text-[#FFF8F0]"
                      : "text-[#F5D7BA] hover:bg-white/[0.08] hover:text-[#FFF8F0]"
                  )}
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
                    className="w-full justify-center rounded-full border-[#F5D7BA]/45 bg-transparent text-[#FFF8F0] hover:bg-white/[0.1] hover:text-[#FFF8F0]"
                    onClick={() => {
                      logout()
                      setMobileMenuOpen(false)
                      router.push("/")
                    }}
                  >
                    Sign Out
                  </Button>
                  <Button
                    className="w-full justify-center rounded-full bg-[#FFF2E5] font-semibold text-[#25351F] hover:bg-white"
                    asChild
                  >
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
                  <Button
                    variant="outline"
                    className="w-full justify-center rounded-full border-[#F5D7BA]/45 bg-transparent text-[#FFF8F0] hover:bg-white/[0.1] hover:text-[#FFF8F0]"
                    asChild
                  >
                    <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                      Login
                    </Link>
                  </Button>
                  <Button
                    className="w-full justify-center rounded-full bg-[#FFF2E5] font-semibold text-[#25351F] hover:bg-white"
                    asChild
                  >
                    <Link href="/auth/signup" onClick={() => setMobileMenuOpen(false)}>
                      Sign Up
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
