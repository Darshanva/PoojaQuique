"use client"

import * as React from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/toaster"
import { AppToaster } from "@/components/ui/AppToaster"
import { AuthProvider } from "@/components/auth/AuthProvider"
import { StoreHydrator } from "@/components/StoreHydrator"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { Suspense } from "react"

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
            <ReactQueryDevtools initialIsOpen={false} />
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