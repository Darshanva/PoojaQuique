import { io, type Socket } from "socket.io-client"

let socket: Socket | null = null

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "https://pujaquick-socket.onrender.com"

export function getRealtimeSocket() {
  if (typeof window === "undefined") return null
  if (socket) return socket
  socket = io(SOCKET_URL, {
    path: process.env.NEXT_PUBLIC_SOCKET_PATH || "/socket.io",
    transports: ["websocket", "polling"],
    autoConnect: true,
    withCredentials: true,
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
