const http = require("http");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 4001;
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || "https://pujaquick.vercel.app")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0] || "https://pujaquick.vercel.app";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Allow-Credentials": "true",
    "Content-Type": "application/json",
  };
}

const httpServer = http.createServer((req, res) => {
  const origin = req.headers.origin || "";
  const headers = corsHeaders(origin);

  if (req.method === "OPTIONS") {
    res.writeHead(204, headers);
    res.end();
    return;
  }

  if (req.url === "/health" && req.method === "GET") {
    res.writeHead(200, headers);
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, headers);
    res.end(JSON.stringify({ status: "ok", service: "pujaquick-socket-server" }));
    return;
  }

  res.writeHead(404, headers);
  res.end(JSON.stringify({ error: "Not found" }));
});

const io = new Server(httpServer, {
  path: "/socket.io",
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("[socket] connected", socket.id);

  socket.on("join", (room) => {
    if (typeof room === "string" && room) socket.join(room);
  });

  socket.on("leave", (room) => {
    if (typeof room === "string" && room) socket.leave(room);
  });

  socket.on("booking:update", (payload) => {
    io.emit("booking:update", payload);
  });

  socket.on("availability:update", (payload) => {
    io.emit("availability:update", payload);
  });

  socket.on("chat:message", (payload) => {
    const room = payload && typeof payload === "object" && payload.conversationId ? String(payload.conversationId) : null;
    // Room-only delivery: never broadcast private messages to all clients
    if (room) io.to(room).emit("chat:message", payload);
  });

  // WebRTC signaling relay (room-scoped; sender excluded via socket.to)
  const relayCall = (event) => (payload) => {
    if (!payload || typeof payload !== "object") return;
    const room = typeof payload.room === "string" && payload.room.length > 0 && payload.room.length <= 200 ? payload.room : null;
    if (!room) return;
    socket.to(room).emit(event, payload);
  };
  socket.on("call:offer", relayCall("call:offer"));
  socket.on("call:answer", relayCall("call:answer"));
  socket.on("call:ice", relayCall("call:ice"));
  socket.on("call:end", relayCall("call:end"));
  socket.on("call:reject", relayCall("call:reject"));

  socket.on("notification:new", (payload) => {
    const userId = payload && typeof payload === "object" && payload.userId ? String(payload.userId) : null;
    if (userId) io.to(`user:${userId}`).emit("notification:new", payload);
    else io.emit("notification:new", payload);
  });

  socket.on("tracking:update", (payload) => {
    const bookingId = payload && typeof payload === "object" && payload.bookingId ? String(payload.bookingId) : null;
    if (bookingId) io.to(`booking:${bookingId}`).emit("tracking:update", payload);
    else io.emit("tracking:update", payload);
  });

  socket.on("disconnect", (reason) => {
    console.log("[socket] disconnected", socket.id, reason);
  });
});

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Socket server listening on ${PORT}`);
});
