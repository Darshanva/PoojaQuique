"use client"

import { HashScroll, HubSection } from "@/components/dashboard/HubPrimitives"
import { LoyaltyPoints } from "@/components/dashboard/Loyalty"
import { Reviews } from "@/components/dashboard/Reviews"

export function CustomerRewardsReviews() {
  return (
    <div className="space-y-5">
      <HashScroll />

      <HubSection
        id="loyalty"
        title="Loyalty Summary"
        subtitle="Earn 100 points per completed ceremony and redeem rewards"
      >
        <LoyaltyPoints embedded />
      </HubSection>

      <HubSection
        id="reviews"
        title="Reviews"
        subtitle="Review completed bookings and browse your review history"
      >
        <Reviews embedded />
      </HubSection>
    </div>
  )
}
