import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Inter } from "next/font/google"
import "./globals.css"
import { Providers } from "./providers"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
})

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: {
    default: "PujaQuick – Your Personal Spiritual Gateway",
    template: "%s | PujaQuick",
  },
  description: "Instant, Verified, and Traditional Pujari Booking Platform. Book verified Pujaris in 3 hours with AI matching, trust scores, and seamless payments.",
  keywords: ["pujari", "booking", "puja", "spiritual", "hindu", "ceremony", "wedding", "housewarming", "ganesh puja", "lakshmi puja"],
  authors: [{ name: "PujaQuick" }],
  creator: "PujaQuick",
  publisher: "PujaQuick",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://pujaquick.com"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://pujaquick.com",
    siteName: "PujaQuick",
    title: "PujaQuick – Your Personal Spiritual Gateway",
    description: "Instant, Verified, and Traditional Pujari Booking Platform. Book verified Pujaris in 3 hours.",
  },
  twitter: {
    card: "summary",
    title: "PujaQuick – Your Personal Spiritual Gateway",
    description: "Instant, Verified, and Traditional Pujari Booking Platform.",
    creator: "@pujaquick",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/site.webmanifest",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F7FB" },
    { media: "(prefers-color-scheme: dark)", color: "#0F172A" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <Providers>
          <div id="main-content" tabIndex={-1} className="flex min-h-full flex-col outline-none">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  )
}