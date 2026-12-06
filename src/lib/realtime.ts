import { io, type Socket } from "socket.io-client"

let socket: Socket | null = null

export function getRealtimeSocket() {
  if (typeof window === "undefined") return null
  if (socket) return socket
  const url = process.env.NEXT_PUBLIC_SOCKET_URL || window.location.origin
  socket = io(url, { path: "/api/socket", transports: ["websocket", "polling"], autoConnect: true })
  return socket
}

export function emitRealtime(event: string, payload: unknown) {
  const s = getRealtimeSocket()
  s?.emit(event, payload)
}
