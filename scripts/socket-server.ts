import { createServer } from "http"
import { Server } from "socket.io"

const port = Number(process.env.SOCKET_PORT || 4001)
const httpServer = createServer()
const io = new Server(httpServer, {
  path: "/api/socket",
  cors: { origin: process.env.NEXT_PUBLIC_APP_URL || "*", methods: ["GET", "POST"] },
})

io.on("connection", (socket) => {
  console.log("[socket] connected", socket.id)

  socket.on("join", (room: string) => { if (room) socket.join(room) })
  socket.on("leave", (room: string) => { if (room) socket.leave(room) })

  socket.on("booking:update", (payload) => {
    io.emit("booking:update", payload)
  })
  socket.on("chat:message", (payload) => {
    const room = typeof payload === "object" && payload && "conversationId" in payload ? String((payload as { conversationId?: string }).conversationId) : null
    // Room-only delivery: never broadcast private messages to all clients
    if (room) io.to(room).emit("chat:message", payload)
  })
  socket.on("availability:update", (payload) => {
    io.emit("availability:update", payload)
  })
  socket.on("tracking:update", (payload) => {
    const bookingId = typeof payload === "object" && payload && "bookingId" in payload ? String((payload as { bookingId?: string }).bookingId) : null
    if (bookingId) io.to(`booking:${bookingId}`).emit("tracking:update", payload)
    else io.emit("tracking:update", payload)
  })

  socket.on("disconnect", () => console.log("[socket] disconnected", socket.id))
})

httpServer.listen(port, () => console.log(`[socket] listening on :${port}`))
