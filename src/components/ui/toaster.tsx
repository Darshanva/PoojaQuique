"use client"

import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

export function Toaster() {
  return (
    <ToastProvider>
      <div className="group toast-group flex w-full flex-col items-center gap-2 p-4 fixed inset-0 z-[100] pointer-events-none bottom-0 right-0">
        <ToastViewport
          className="w-full max-w-sm pointer-events-auto grid gap-2 sm:max-w-[420px] md:max-w-[500px]"
        />
      </div>
    </ToastProvider>
  )
}

type ToastProps = React.ComponentProps<typeof Toast>

export function ToastComponent({ ...props }: ToastProps) {
  return (
    <Toast
      {...props}
      className={cn(
        "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-2xl border p-4 pr-8 shadow-md transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full",
        props.className
      )}
    >
      <div className="grid gap-1">
        <ToastTitle
          className={cn(
            "text-sm font-semibold [&+div]:text-xs",
            props.className
          )}
        />
        <ToastDescription
          className={cn(
            "text-sm opacity-90 [&+div]:text-xs",
            props.className
          )}
        />
      </div>
      <ToastClose
        className={cn(
          "absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 [&>svg]:size-4",
          props.className
        )}
      >
        <X className="h-4 w-4" />
      </ToastClose>
    </Toast>
  )
}