import { io, type Socket } from "socket.io-client"

let socket: Socket | null = null

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "https://pujaquick-socket.onrender.com"

export function getRealtimeSocket() {
  if (typeof window === "undefined") return null
  if (socket) return socket
  socket = io(SOCKET_URL, {
    path: process.env.NEXT_PUBLIC_SOCKET_PATH || "/socket.io",
    transports: ["websocket", "polling"],
    autoConnect: typeof navigator === "undefined" ? true : navigator.onLine,
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    timeout: 10000,
  })
  socket.on("connect_error", () => {
    // keep silent in console; app works without realtime
  })
  window.addEventListener("online", () => {
    if (!document.hidden && !socket?.connected) socket?.connect()
  })
  window.addEventListener("offline", () => { socket?.disconnect() })
  // Pause reconnection attempts in background tabs; resume immediately on focus.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) socket?.disconnect()
    else if (navigator.onLine && !socket?.connected) socket?.connect()
  })
  return socket
}

export function emitRealtime(event: string, payload: unknown) {
  const s = getRealtimeSocket()
  s?.emit(event, payload)
}

export function onRealtime(event: string, handler: (...args: unknown[]) => void) {
  const s = getRealtimeSocket()
  if (!s) return () => {}
  s.on(event, handler)
  return () => { s.off(event, handler) }
}
