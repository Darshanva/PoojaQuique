# PujaQuick

Your Personal Spiritual Gateway — Instant, Verified, and Traditional. Book certified Pujaris for any ceremony with AI-powered matching and transparent pricing.

**Live Demo:** [https://pooja-quique.vercel.app](https://pooja-quique.vercel.app)

## Tech Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS + shadcn/ui
- Prisma (schema ready)
- LocalStorage-based demo auth
- Zustand for bookings store

## Getting Started

```bash
npm install
npm run dev
```

## Demo Accounts

| Role     | Email               | Password  |
|----------|---------------------|-----------|
| Customer | customer@demo.com   | demo1234  |
| Pujari   | pujari@demo.com     | demo1234  |
| Admin    | admin@demo.com      | demo1234  |

## Recent Fixes

- Fixed broken footer service links (now point to correct ceremony pages)
- Added redirects for `/login`, `/signup`, `/pujaris`
- Booking page now reads search params from Hero search form
- Added missing service detail pages for Griha Pravesh & Navagraha Shanti
- Cart badge reads from localStorage (shows only when items exist)

## Still Recommended

- Wire real Razorpay payments
- Real OTP / Firebase auth
- Proper Muhurtha / Panchang integration
- Working in-app chat
- Real geo search filters
