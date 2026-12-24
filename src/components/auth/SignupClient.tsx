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
  Smartphone,
  Shield,
  User,
} from "lucide-react"
import Link from "next/link"

import { useAuth, type UserRole } from "@/components/auth/AuthProvider"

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

export function SignupClient() {
  const { signup, loginWithOtp } = useAuth()
  const [activeTab, setActiveTab] = React.useState<"phone" | "email">("email")
  const [_step, setStep] = React.useState(1)
  const [formData, setFormData] = React.useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
    referralCode: "",
    role: "devotee" as UserRole,
    city: "",
    language: "",
    experience: "",
    specialization: "",
  })
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [termsAccepted, setTermsAccepted] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [otpSent, setOtpSent] = React.useState(false)
  const [otpLoading, setOtpLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [pujariFiles, setPujariFiles] = React.useState<File[]>([])

  const handlePhoneSubmit = async () => {
    if (!formData.phone || formData.phone.length !== 10) return
    setOtpLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setOtpLoading(false)
    setOtpSent(true)
  }

  const handleOtpSubmit = async () => {
    if (formData.otp.length !== 6) return
    setIsLoading(true)
    const res = await loginWithOtp(formData.phone)
    setIsLoading(false)
    if (!res.ok || !res.user) return
    setStep(2)
    window.location.href = postLoginTarget(res.user.role)
  }

  const handleEmailSubmit = async () => {
    setError(null)
    if (!formData.name.trim()) { setError('Please enter your full name.'); return }
    if (!formData.email.trim()) { setError('Please enter your email address.'); return }
    if (formData.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match.'); return }
    if (!formData.email || !formData.password || formData.password !== formData.confirmPassword) return
    if (!termsAccepted) return
    setIsLoading(true)
    const res = await signup({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      phone: formData.phone.trim() || undefined,
      role: formData.role,
      ...(formData.role === "pujari" ? {
        city: formData.city.trim() || undefined,
        languages: formData.language.split(",").map((x) => x.trim()).filter(Boolean),
        experienceYrs: formData.experience ? Number(formData.experience) : undefined,
        specialities: formData.specialization.split(",").map((x) => x.trim()).filter(Boolean),
      } : {}),
    })
    setIsLoading(false)
    if (!res.ok || !res.user) return
    // Pujari documents: upload now that session cookie exists, then save URLs to profile
    if (formData.role === "pujari" && pujariFiles.length > 0) {
      try {
        const urls: string[] = []
        for (const f of pujariFiles.slice(0, 5)) {
          const fd = new FormData()
          fd.append("file", f)
          fd.append("folder", "pujaquick/pujari-documents")
          const up = await fetch("/api/uploads", { method: "POST", body: fd, credentials: "include" })
          const ud = await up.json().catch(() => null) as { url?: string } | null
          if (ud?.url) urls.push(ud.url)
        }
        if (urls.length > 0) {
          await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ documents: urls }) }).catch(() => null)
        }
      } catch { /* documents can be re-uploaded from pujari profile later */ }
    }
    window.location.href = postLoginTarget(res.user.role)
  }

  const handleGoogleSignup = async () => {
    rememberNextForGoogle()
    window.location.href = "/api/auth/google?role=" + encodeURIComponent(formData.role)
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const _renderPhoneTab = () => (
    <form onSubmit={e => { e.preventDefault(); handlePhoneSubmit(); }}>
      <div className="space-y-4">
        <div>
          <Label htmlFor="name" className="block text-sm font-medium mb-1">
            Full Name
          </Label>
          <Input
            id="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={e => handleChange("name", e.target.value)}
            required
          />
        </div>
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
              value={formData.phone}
              onChange={e => handleChange("phone", e.target.value.replace(/\D/g, '').slice(0, 10))}
              className="pl-12"
              maxLength={10}
              required
            />
          </div>
        </div>
        <div>
          <Label htmlFor="referralCode" className="block text-sm font-medium mb-1">
            Referral Code (Optional)
          </Label>
          <Input
            id="referralCode"
            placeholder="Enter referral code"
            value={formData.referralCode}
            onChange={e => handleChange("referralCode", e.target.value)}
          />
        </div>
        <Button
          className="w-full gap-2 shadow-sm"
          type="button"
          onClick={() => { setActiveTab("email"); setError("Phone OTP signup is not enabled yet. Please use Email signup.") }}
          disabled={otpLoading}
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

  const _renderOtpTab = () => (
    <form onSubmit={e => { e.preventDefault(); handleOtpSubmit(); }}>
      <div className="space-y-4">
        <div className="glass p-4 rounded-xl text-center">
          <p className="text-sm text-muted-foreground mb-2">We&apos;ve sent a 6-digit OTP to</p>
          <p className="font-heading text-lg font-semibold">+91 {formData.phone.slice(0, 5)} {formData.phone.slice(5)}</p>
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
                value={formData.otp[i] || ""}
                onChange={e => {
                  const val = e.target.value.slice(0, 1)
                  setFormData(prev => ({ ...prev, otp: prev.otp.slice(0, i) + val + prev.otp.slice(i + 1) }))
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
          type="button"
          onClick={() => setStep(2)}
          disabled={formData.otp.length !== 6 || isLoading}
        >
          {isLoading ? (
            <>
              <span className="animate-spin">⏳</span>
              Verifying...
            </>
          ) : (
            <>
              <Shield className="size-4" />
              Verify & Continue
            </>
          )}
        </Button>

        <Button
          variant="ghost"
          className="w-full mt-3"
          type="button"
          onClick={() => { setOtpSent(false); setFormData(prev => ({ ...prev, otp: "" })); }}
        >
          Resend OTP
        </Button>
      </div>
    </form>
  )

  const _renderEmailTab = () => (
    <form onSubmit={e => { e.preventDefault(); handleEmailSubmit(); }}>
      <div className="space-y-4">
        <div>
          <Label htmlFor="name" className="block text-sm font-medium mb-1">
            Full Name
          </Label>
          <Input
            id="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={e => handleChange("name", e.target.value)}
            required
          />
        </div>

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
              value={formData.email}
              onChange={e => handleChange("email", e.target.value)}
              className="pl-12"
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="password" className="block text-sm font-medium mb-1">
            Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password (min 6 chars)"
              value={formData.password}
              onChange={e => handleChange("password", e.target.value)}
              className="pl-12 pr-12"
              required
              minLength={6}
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-1/2 -translate-y-1/2"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </div>
        </div>

        <div>
          <Label htmlFor="confirmPassword" className="block text-sm font-medium mb-1">
            Confirm Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={e => handleChange("confirmPassword", e.target.value)}
              className="pl-12 pr-12"
              required
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-1/2 -translate-y-1/2"
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </div>
          {formData.confirmPassword && formData.password !== formData.confirmPassword && (
            <p className="text-xs text-destructive mt-1">Passwords don&apos;t match</p>
          )}
        </div>

        <div>
          <Label htmlFor="referralCode" className="block text-sm font-medium mb-1">
            Referral Code (Optional)
          </Label>
          <Input
            id="referralCode"
            placeholder="Enter referral code"
            value={formData.referralCode}
            onChange={e => handleChange("referralCode", e.target.value)}
          />
        </div>

        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="terms"
            checked={termsAccepted}
            onChange={e => setTermsAccepted(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-border bg-transparent text-primary focus:ring-primary"
            required
          />
          <Label htmlFor="terms" className="text-sm text-muted-foreground">
            I agree to the{' '}
            <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
          </Label>
        </div>

        <div>
          <Label className="block text-sm font-medium mb-1">I am signing up as</Label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, role: "devotee" as UserRole }))}
              className={`rounded-xl border p-4 text-left transition-all ${
                formData.role === "devotee"
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border bg-card"
              }`}
            >
              <span className="font-semibold text-foreground">Devotee</span>
              <span className="block text-xs text-muted-foreground mt-1">Book pujaris & manage ceremonies</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, role: "pujari" as UserRole }))}
              className={`rounded-xl border p-4 text-left transition-all ${
                formData.role === "pujari"
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border bg-card"
              }`}
            >
              <span className="font-semibold text-foreground">Pujari</span>
              <span className="block text-xs text-muted-foreground mt-1">Offer puja services</span>
            </button>
          </div>
        </div>

        <Button
          className="w-full gap-2 shadow-sm"
          type="submit"
          disabled={isLoading || !termsAccepted || formData.password !== formData.confirmPassword}
        >
          {isLoading ? (
            <>
              <span className="animate-spin">⏳</span>
              Creating Account...
            </>
          ) : (
            <>
              <User className="size-4" />
              Create Account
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
        <h1 className="font-heading text-3xl font-bold mb-2">Create Your Account</h1>
        <p className="text-muted-foreground">Join 100,000+ families booking ceremonies with PujaQuick</p>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">{error}</div>}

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

        {/* Phone/OTP Tab */}
        <TabsContent value="phone" className="mt-6 animate-in fade-in-0 zoom-in-95 duration-300">
          {!otpSent ? (
            <form onSubmit={e => { e.preventDefault(); handlePhoneSubmit(); }}>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="block text-sm font-medium mb-1">
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={e => handleChange("name", e.target.value)}
                    required
                  />
                </div>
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
                      value={formData.phone}
                      onChange={e => handleChange("phone", e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="pl-12"
                      maxLength={10}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="referralCode" className="block text-sm font-medium mb-1">
                    Referral Code (Optional)
                  </Label>
                  <Input
                    id="referralCode"
                    placeholder="Enter referral code"
                    value={formData.referralCode}
                    onChange={e => handleChange("referralCode", e.target.value)}
                  />
                </div>
                <Button
                  className="w-full gap-2 shadow-sm"
                  type="button"
                  onClick={() => { setActiveTab("email"); setError("Phone OTP signup is not enabled yet. Please use Email signup.") }}
                  disabled={otpLoading}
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
          ) : (
            <form onSubmit={e => { e.preventDefault(); handleOtpSubmit(); }}>
              <div className="space-y-4">
                <div className="glass p-4 rounded-xl text-center">
                  <p className="text-sm text-muted-foreground mb-2">We&apos;ve sent a 6-digit OTP to</p>
                  <p className="font-heading text-lg font-semibold">+91 {formData.phone.slice(0, 5)} {formData.phone.slice(5)}</p>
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
                        value={formData.otp[i] || ""}
                        onChange={e => {
                          const val = e.target.value.slice(0, 1)
                          setFormData(prev => ({ ...prev, otp: prev.otp.slice(0, i) + val + prev.otp.slice(i + 1) }))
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
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={formData.otp.length !== 6 || isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="animate-spin">⏳</span>
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Shield className="size-4" />
                      Verify & Continue
                    </>
                  )}
                </Button>

                <Button
                  variant="ghost"
                  className="w-full mt-3"
                  type="button"
                  onClick={() => { setOtpSent(false); setFormData(prev => ({ ...prev, otp: "" })); }}
                >
                  Resend OTP
                </Button>
              </div>
            </form>
          )}
        </TabsContent>

        {/* Email/Password Tab */}
        <TabsContent value="email" className="mt-6 animate-in fade-in-0 zoom-in-95 duration-300">
          <form onSubmit={e => { e.preventDefault(); handleEmailSubmit(); }}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="block text-sm font-medium mb-1">
                  Full Name
                </Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={e => handleChange("name", e.target.value)}
                  required
                />
              </div>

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
                    value={formData.email}
                    onChange={e => handleChange("email", e.target.value)}
                    className="pl-12"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="password" className="block text-sm font-medium mb-1">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password (min 6 chars)"
                    value={formData.password}
                    onChange={e => handleChange("password", e.target.value)}
                    className="pl-12 pr-12"
                    required
                    minLength={6}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="confirmPassword" className="block text-sm font-medium mb-1">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={e => handleChange("confirmPassword", e.target.value)}
                    className="pl-12 pr-12"
                    required
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                </div>
                {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                  <p className="text-xs text-destructive mt-1">Passwords don&apos;t match</p>
                )}
              </div>

              <div>
                <Label htmlFor="referralCode" className="block text-sm font-medium mb-1">
                  Referral Code (Optional)
                </Label>
                <Input
                  id="referralCode"
                  placeholder="Enter referral code"
                  value={formData.referralCode}
                  onChange={e => handleChange("referralCode", e.target.value)}
                />
              </div>

              <div>
                <Label className="block text-sm font-medium mb-2">I am signing up as</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setFormData(prev => ({ ...prev, role: "devotee" as UserRole }))} className={`rounded-xl border p-4 text-left transition-all ${formData.role === "devotee" ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border bg-card"}`}>
                    <span className="font-semibold text-foreground">Customer</span>
                    <span className="block text-xs text-muted-foreground mt-1">Book pujaris & manage ceremonies</span>
                  </button>
                  <button type="button" onClick={() => setFormData(prev => ({ ...prev, role: "pujari" as UserRole }))} className={`rounded-xl border p-4 text-left transition-all ${formData.role === "pujari" ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border bg-card"}`}>
                    <span className="font-semibold text-foreground">Become a Pujari</span>
                    <span className="block text-xs text-muted-foreground mt-1">Offer puja services (pending verification)</span>
                  </button>
                </div>
              </div>

              {formData.role === "pujari" && (
                <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
                  <div>
                    <Label htmlFor="p-city" className="block text-sm font-medium mb-1">City</Label>
                    <Input id="p-city" placeholder="e.g. Mumbai" value={formData.city} onChange={e => handleChange("city", e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="p-language" className="block text-sm font-medium mb-1">Languages (comma separated)</Label>
                    <Input id="p-language" placeholder="Hindi, Sanskrit, English" value={formData.language} onChange={e => handleChange("language", e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="p-experience" className="block text-sm font-medium mb-1">Experience (years)</Label>
                    <Input id="p-experience" type="number" min={0} max={70} placeholder="e.g. 10" value={formData.experience} onChange={e => handleChange("experience", e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="p-specialization" className="block text-sm font-medium mb-1">Specialization (comma separated)</Label>
                    <Input id="p-specialization" placeholder="Ganesh Puja, Lakshmi Puja" value={formData.specialization} onChange={e => handleChange("specialization", e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="p-documents" className="block text-sm font-medium mb-1">Documents (ID / certificates)</Label>
                    <Input id="p-documents" type="file" multiple accept="image/*,.pdf" onChange={e => setPujariFiles(Array.from(e.target.files || []))} />
                    {pujariFiles.length > 0 && <p className="text-xs text-muted-foreground mt-1">{pujariFiles.length} file(s) selected ? uploaded securely after account creation.</p>}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  checked={termsAccepted}
                  onChange={e => setTermsAccepted(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-border bg-transparent text-primary focus:ring-primary"
                  required
                />
                <Label htmlFor="terms" className="text-sm text-muted-foreground">
                  I agree to the{' '}
                  <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                </Label>
              </div>

              <Button
                className="w-full gap-2 shadow-sm"
                type="submit"
                disabled={isLoading || !termsAccepted || formData.password !== formData.confirmPassword}
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    <User className="size-4" />
                    Create Account
                  </>
                )}
              </Button>
            </div>
          </form>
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
          onClick={handleGoogleSignup}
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

      {/* Sign In Link */}
      <p
        className="mt-6 text-center text-sm text-muted-foreground animate-in fade-in duration-300"
        
        
        
      >
        Already have an account?{" "}
        <Link href="/auth/login" className="text-primary font-medium hover:underline">
          Sign in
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