import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 5"] } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: false } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
    // Tests must never reach the production socket server: parallel workers
    // share the same fake user ids, so a live room would broadcast one
    // worker's messages into another worker's thread (flaky duplicates).
    // Chat E2E covers the REST + polling fallback, which must work without realtime.
    env: { ...process.env, NEXT_PUBLIC_SOCKET_URL: "http://127.0.0.1:9" },
  },
})
