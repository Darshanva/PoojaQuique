# PujaQuick Socket.IO Server (Render)

This is a standalone Socket.IO service for PujaQuick. Do **not** deploy the Next.js app from this folder.

## Render Setup (Manual)

1. In Render, click **New +** → **Web Service**.
2. Connect the GitHub repo: `Darshanva/PoojaQuique`.
3. Set these values:
   - **Name:** `pujaquick-socket-server`
   - **Root Directory:** `socket-server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm run socket`
   - **Health Check Path:** `/health`
4. Add environment variables:
   - `CORS_ORIGINS=https://pujaquick.vercel.app`
   - `NODE_VERSION=20`
   - (`PORT` is provided by Render automatically; do not hardcode.)
5. Deploy.

## Verify

- Health check: `GET https://<your-render-service>.onrender.com/health`
  - Expected response: `{"status":"ok"}`

## Socket.IO Client Config (Vercel app)

Set in Vercel env:

- `NEXT_PUBLIC_SOCKET_URL=https://<your-render-service>.onrender.com`

The client uses path `/socket.io` (default Socket.IO path).

## Events

Emits/listens:
- `booking:update`
- `availability:update`
- `chat:message`
- `notification:new`
- `tracking:update`

Also supports:
- `join` (room name)
- `leave` (room name)
