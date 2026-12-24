"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  Shield,
  Smartphone,
} from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/auth/AuthProvider"

function dashboardPathForRole(role: string) {
  if (role === "pujari") return "/pujari-dashboard"
  if (role === "admin") return "/admin-dashboard"
  return "/customer-dashboard"
}

function safeNextPath(): string | null {
  try {
    const next = new URLSearchParams(window.location.search).get("next")
    if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/auth/")) return next
  } catch {}
  return null
}

function postLoginTarget(role: string) {
  return safeNextPath() || dashboardPathForRole(role)
}

function rememberNextForGoogle() {
  const next = safeNextPath()
  if (next) document.cookie = `pq_next=${encodeURIComponent(next)}; path=/; max-age=600; SameSite=Lax`
}

export function LoginClient() {
  const { login, loginWithOtp } = useAuth()

  const [activeTab, setActiveTab] = React.useState<"phone" | "email">("email")
  const [phone, setPhone] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [remember, setRemember] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [otpSent, setOtpSent] = React.useState(false)
  const [otp, setOtp] = React.useState("")
  const [otpLoading, setOtpLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const handlePhoneSubmit = async () => {
    setError(null)
    if (!phone) return
    setOtpLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setOtpLoading(false)
    setOtpSent(true)
  }

  const handleOtpSubmit = async () => {
    if (otp.length !== 6) return
    setError(null)
    setIsLoading(true)
    const res = await loginWithOtp(phone)
    setIsLoading(false)
    if (!res.ok || !res.user) {
      setError(res.error || "Login failed. Please try again.")
      return
    }
    window.location.href = postLoginTarget(res.user.role)
  }

  const [needsVerification, setNeedsVerification] = React.useState(false)
  const handleEmailSubmit = async () => {
    if (!email || !password) return
    setError(null)
    setNeedsVerification(false)
    setIsLoading(true)
    const res = await login(email, password)
    setIsLoading(false)
    if (!res.ok || !res.user) {
      setError(res.error || "Login failed. Please try again.")
      if (res.needsVerification) setNeedsVerification(true)
      return
    }
    window.location.href = postLoginTarget(res.user.role)
  }

  const resendVerification = async () => {
    setError(null)
    try {
      const res = await fetch("/api/auth/resend-verification", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim() }) })
      const data = await res.json().catch(() => null) as { success?: boolean; message?: string; error?: string } | null
      if (res.ok && data?.success) setError(data.message || "Verification email sent. Please check your inbox.")
      else setError(data?.error || "Verification email could not be sent. Please try again later.")
    } catch {
      setError("Verification email could not be sent. Please try again later.")
    }
  }

  const handleGoogleLogin = async () => {
    rememberNextForGoogle()
    window.location.href = "/api/auth/google?role=devotee"
  }

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const err = params.get("error")
    if (!err) return
    queueMicrotask(() => {
      if (err === "google_not_configured") setError("Google sign-in is not configured yet. Please sign in with email and password.")
      else setError("Google sign-in failed. Please try again or use email sign-in.")
    })
  }, [])

  const renderPhoneTab = () => (
    <form onSubmit={e => { e.preventDefault(); handlePhoneSubmit(); }}>
      <div className="space-y-4">
        <div>
          <Label htmlFor="phone" className="block text-sm font-medium mb-1">
            Phone Number
          </Label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">+91</span>
            <Input
              id="phone"
              type="tel"
              placeholder="98765 43210"
              value={phone}
              onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              className="pl-12"
              maxLength={10}
              required
            />
          </div>
        </div>
        <Button
          className="w-full gap-2 shadow-sm"
          type="button" onClick={() => { setActiveTab("email"); setError("Phone OTP sign-in is not enabled yet. Please sign in with email and password.") }}
        >
          {otpLoading ? (
            <>
              <span className="animate-spin">⏳</span>
              Sending OTP...
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              Send OTP
            </>
          )}
        </Button>
      </div>
    </form>
  )

  const renderOtpTab = () => (
    <form onSubmit={e => { e.preventDefault(); handleOtpSubmit(); }}>
      <div className="space-y-4">
        <div className="glass p-4 rounded-xl text-center">
          <p className="text-sm text-muted-foreground mb-2">We&apos;ve sent a 6-digit OTP to</p>
          <p className="font-heading text-lg font-semibold">+91 {phone.slice(0, 5)} {phone.slice(5)}</p>
          <Button variant="ghost" size="sm" className="mt-3" type="button" onClick={() => setOtpSent(false)}>
            Change number
          </Button>
        </div>

        <div>
          <Label htmlFor="otp" className="block text-sm font-medium mb-1">
            Enter OTP
          </Label>
          <div className="flex gap-3">
            {[...Array(6)].map((_, i) => (
              <input
                key={i}
                type="text"
                maxLength={1}
                value={otp[i] || ""}
                onChange={e => {
                  const val = e.target.value.slice(0, 1)
                  setOtp(prev => prev.slice(0, i) + val + prev.slice(i + 1))
                  if (val && i < 5) {
                    const nextInput = document.getElementById(`otp-${i + 1}`)
                    nextInput?.focus()
                  }
                  if (!val && i > 0) {
                    const prevInput = document.getElementById(`otp-${i - 1}`)
                    prevInput?.focus()
                  }
                }}
                onKeyDown={e => {
                  if (e.key === "Backspace" && !e.currentTarget.value && i > 0) {
                    const prevInput = document.getElementById(`otp-${i - 1}`)
                    prevInput?.focus()
                  }
                }}
                id={`otp-${i}`}
                className="w-10 h-12 text-center text-xl font-semibold glass rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                autoComplete="one-time-code"
                inputMode="numeric"
              />
            ))}
          </div>
        </div>

        <Button
          className="w-full gap-2 shadow-sm"
          type="submit"
          disabled={otp.length !== 6 || isLoading}
        >
          {isLoading ? (
            <>
              <span className="animate-spin">⏳</span>
              Verifying...
            </>
          ) : (
            <>
              <Shield className="size-4" />
              Verify & Sign In
            </>
          )}
        </Button>

        <Button
          variant="ghost"
          className="w-full mt-3"
          type="button"
          onClick={() => { setOtpSent(false); setOtp(""); }}
        >
          Resend OTP
        </Button>
      </div>
    </form>
  )

  const renderEmailTab = () => (
    <form onSubmit={e => { e.preventDefault(); handleEmailSubmit(); }}>
      <div className="space-y-4">
        <div>
          <Label htmlFor="email" className="block text-sm font-medium mb-1">
            Email Address
          </Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="pl-12"
              required
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <Label htmlFor="password" className="block text-sm font-medium">
              Password
            </Label>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="pl-12 pr-12"
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={e => setRemember(e.target.checked)}
              className="w-4 h-4 rounded border-border bg-transparent text-primary focus:ring-primary"
            />
            <span className="text-sm text-muted-foreground">Remember me</span>
          </label>
          <Link href="/auth/login" className="text-sm text-primary hover:underline">
            Forgot Password?
          </Link>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            <p>{error}</p>
            {needsVerification && (
              <button type="button" onClick={() => void resendVerification()} className="mt-1 font-semibold underline">Resend verification email</button>
            )}
          </div>
        )}

        <Button
          className="w-full gap-2 shadow-sm"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <span className="animate-spin">⏳</span>
              Signing in...
            </>
          ) : (
            <>
              <Shield className="size-4" />
              Sign In
            </>
          )}
        </Button>

      </div>
    </form>
  )

  return (
    <div className="w-full max-w-md">
      {/* Brand Header */}
      <div
        className="text-center mb-8 animate-in fade-in duration-300"
        
        
      >
        <Link href="/" className="inline-flex items-center gap-2 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <span className="font-heading text-2xl font-bold text-white">PQ</span>
          </div>
        </Link>
        <h1 className="font-heading text-3xl font-bold mb-2">Welcome Back</h1>
        <p className="text-muted-foreground">Sign in to book ceremonies, track bookings, and more</p>
      </div>

      {/* Auth Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-6">
        <TabsList className="glass w-full justify-center gap-1 p-1 rounded-xl border border-border">
          <TabsTrigger value="phone" className="px-4 py-2.5 text-sm flex items-center gap-2">
            <Smartphone className="size-4" />
            Phone
          </TabsTrigger>
          <TabsTrigger value="email" className="px-4 py-2.5 text-sm flex items-center gap-2">
            <Mail className="size-4" />
            Email
          </TabsTrigger>
        </TabsList>

        <TabsContent value="phone" className="mt-6 animate-in fade-in-0 zoom-in-95 duration-300">
          {!otpSent ? renderPhoneTab() : renderOtpTab()}
        </TabsContent>

        <TabsContent value="email" className="mt-6 animate-in fade-in-0 zoom-in-95 duration-300">
          {renderEmailTab()}
        </TabsContent>
      </Tabs>

      {/* Social Login */}
      <div
        className="mt-8 animate-in fade-in duration-300"
        
        
        
      >
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full gap-3"
          onClick={handleGoogleLogin}
          disabled={isLoading}
        >
          <svg className="size-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span>Continue with Google</span>
        </Button>
      </div>

      {/* Sign Up Link */}
      <p
        className="mt-6 text-center text-sm text-muted-foreground animate-in fade-in duration-300"
        
        
        
      >
        Don&apos;t have an account?{" "}
        <Link href="/auth/signup" className="text-primary font-medium hover:underline">
          Sign up
        </Link>
      </p>

      {/* Trust Indicators */}
      <div
        className="mt-8 pt-6 border-t border-border animate-in fade-in duration-300"
        
        
        
      >
        <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Shield className="size-3.5" />
            <span>Secure & Private</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="size-3.5" />
            <span>Verified Pujaris</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="size-3.5" />
            <span>Instant Booking</span>
          </div>
        </div>
      </div>
    </div>
  )
}