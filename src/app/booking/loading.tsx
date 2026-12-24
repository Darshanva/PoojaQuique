import { Skeleton } from "@/components/ui/skeleton"

export default function BookingLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6" aria-busy="true" aria-label="Loading booking">
      <Skeleton className="h-8 w-56 max-w-full" />
      <div className="mt-6 flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-1 flex-1 rounded-full" />
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-1 flex-1 rounded-full" />
        <Skeleton className="size-10 rounded-full" />
      </div>
      <Skeleton className="mt-6 h-72 rounded-2xl" />
      <Skeleton className="mt-4 h-14 rounded-2xl" />
    </div>
  )
}
