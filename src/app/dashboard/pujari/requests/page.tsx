import { redirect } from "next/navigation"

/** Legacy deep link — preserved for bookmarks, notifications and internal links. */
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function LegacyRedirectPage({ searchParams }: Props) {
  const params = await searchParams
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (Array.isArray(value)) value.forEach((v) => qs.append(key, v))
    else if (value !== undefined) qs.append(key, value)
  })
  const query = qs.toString()
  redirect(`/dashboard/pujari/bookings-earnings${query ? `?${query}` : ""}#booking-requests`)
}
