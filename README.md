# PujaQuick — Bug Fixes Package

Replace the corresponding files in your project with the files in this folder.

## Files included

| File | What was fixed |
|------|----------------|
| `src/components/layout/Header.tsx` | Cart badge no longer hard-coded to `3`. Shows only when cart has items (reads `localStorage.pujaquick_cart`). |
| `src/components/landing/Hero.tsx` | Book Now button layout fixed (no more cut-off text). Date field bound to state. Search params passed to `/booking`. Locale note for date format. |
| `src/app/globals.css` | Brand colors updated to PRD: **Terracotta `#FF6B35`** (primary) + **Teal `#2A9D8F`** (secondary). |
| `src/app/blog/page.tsx` | Blog is no longer empty — 6 sample articles with categories and read times. |
| `src/app/pricing/page.tsx` | Expanded ceremony packages + Pujari subscription plans (Basic/Silver/Gold) as in PRD. |
| `src/components/dashboard/Profile.tsx` | Uses real logged-in user from `AuthProvider` instead of hard-coded "John Doe". Stats show 0 when empty. |
| `prisma/schema.prisma` | Full database schema (User, Pujari, Service, Booking, Payment, Review, Message) aligned with PRD. |

## How to apply

1. Download this `pujaquick-fixes` folder.
2. Copy each file into the **same path** inside your repo root (e.g. overwrite `src/components/layout/Header.tsx`).
3. For Prisma:
   ```bash
   # Add DATABASE_URL to .env
   npx prisma generate
   npx prisma db push
   ```
4. Commit and push to GitHub so Vercel redeploys:
   ```bash
   git add .
   git commit -m "fix: cart badge, hero layout, PRD colors, blog, pricing, prisma schema, profile"
   git push origin master
   ```

## Still recommended (next steps)

These need more work and were not fully implemented in this package:

- Wire Razorpay (keys + verify webhook)
- Real OTP via Firebase / Twilio
- Muhurtha / Panchang picker component
- Working in-app chat and video call
- Real geo filters on search
- Admin fraud tools

## Demo auth (existing)

Your app already uses localStorage-based auth (`AuthProvider`).  
Sign up once, then Sign In works without a backend.  
OTP “login” creates a temporary session for the phone/email entered.
