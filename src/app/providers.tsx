"use client"

import * as React from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/toaster"
import { AppToaster } from "@/components/ui/AppToaster"
import { AuthProvider } from "@/components/auth/AuthProvider"
import { StoreHydrator } from "@/components/StoreHydrator"
import { Suspense } from "react"
import dynamic from "next/dynamic"
import { installBackHistory } from "@/lib/nav-history"

// Dev-only: loaded as a separate chunk in development, never fetched in production
const ReactQueryDevtools = dynamic(
  () => import("@tanstack/react-query-devtools").then((m) => m.ReactQueryDevtools),
  { ssr: false }
)

function getQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  })
}

function ClientProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(getQueryClient)
  React.useEffect(() => { installBackHistory() }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <TooltipProvider>
            <StoreHydrator />
            {children}
            <Toaster />
            <AppToaster />
            {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
          </TooltipProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<></>}>
      <ClientProviders>{children}</ClientProviders>
    </Suspense>
  )
}