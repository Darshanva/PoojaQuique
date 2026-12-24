import { Skeleton } from "@/components/ui/skeleton"

export default function AuthLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-12" aria-busy="true" aria-label="Loading">
      <div className="w-full max-w-md">
        <Skeleton className="mx-auto h-8 w-48 max-w-full" />
        <Skeleton className="mx-auto mt-3 h-4 w-64 max-w-full" />
        <Skeleton className="mt-8 h-12 w-full rounded-xl" />
        <Skeleton className="mt-3 h-12 w-full rounded-xl" />
        <Skeleton className="mt-3 h-12 w-full rounded-xl" />
        <Skeleton className="mt-5 h-12 w-full rounded-xl" />
      </div>
    </div>
  )
}
