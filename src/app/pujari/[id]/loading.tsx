import { Skeleton } from "@/components/ui/skeleton"

export default function PujariLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-24 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading pujari profile">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <Skeleton className="size-28 rounded-2xl" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="mt-3 h-4 w-96 max-w-full" />
          <Skeleton className="mt-2 h-4 w-72 max-w-full" />
        </div>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    </div>
  )
}
