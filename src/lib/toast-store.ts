import { create } from "zustand"

export type ToastKind = "success" | "error" | "info"

export interface AppToast {
  id: number
  message: string
  kind: ToastKind
}

interface ToastState {
  toasts: AppToast[]
  show: (message: string, kind?: ToastKind) => void
  success: (message: string) => void
  error: (message: string) => void
  info: (message: string) => void
  dismiss: (id: number) => void
}

let nextId = 1

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  show: (message, kind = "info") => {
    const id = nextId++
    set((s) => ({ toasts: [...s.toasts, { id, message, kind }] }))
    if (typeof window !== "undefined") {
      window.setTimeout(() => get().dismiss(id), 3500)
    }
  },
  success: (message) => get().show(message, "success"),
  error: (message) => get().show(message, "error"),
  info: (message) => get().show(message, "info"),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = {
  show: (m: string, k?: ToastKind) => useToastStore.getState().show(m, k),
  success: (m: string) => useToastStore.getState().success(m),
  error: (m: string) => useToastStore.getState().error(m),
  info: (m: string) => useToastStore.getState().info(m),
}
