import { test, expect, type Page } from "@playwright/test"

/**
 * Chat flow regression suite (network-mocked, no DB needed).
 * Reproduces: customer <-> pujari message exchange via deep links,
 * bookings "Message" buttons, and the inbox. The socket server is
 * not involved — delivery here is REST + polling fallback, which is
 * exactly the path that must work even when realtime is down.
 */

type MockMsg = {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  text: string
  createdAt: string
  read: boolean
}

const CUSTOMER = { id: "cust-user-1", name: "Test Customer", email: "customer@test.com", role: "devotee" }
const PUJARI = { id: "puj-user-1", name: "Pandit Test Sharma", email: "pujari@test.com", role: "pujari" }

async function setupMocks(page: Page, me: typeof CUSTOMER | typeof PUJARI) {
  const other = me.id === CUSTOMER.id ? PUJARI : CUSTOMER
  const canonical = [me.id, other.id].sort().join("__")
  const store: MockMsg[] = [
    {
      id: "seed-1",
      conversationId: canonical,
      senderId: other.id,
      senderName: other.name,
      text: "Namaste, how can I help?",
      createdAt: new Date(Date.now() - 60000).toISOString(),
      read: false,
    },
  ]
  const posts: Array<{ recipientId: string; text: string }> = []

  // Catch-all for hydration APIs (empty success payloads)
  await page.route("**/api/**", async (route) => {
    const url = route.request().url()
    const empty = (body: unknown) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) })
    if (url.includes("/api/auth/me")) return empty({ success: true, user: me })
    if (url.includes("/api/notifications")) return empty({ success: true, items: [] })
    if (url.includes("/api/family")) return empty({ success: true, members: [] })
    if (url.includes("/api/wishlist")) return empty({ success: true, items: [] })
    if (url.includes("/api/wallet")) return empty({ success: true, wallet: { balance: 0, transactions: [] } })
    if (url.includes("/api/bookings")) return empty({ success: true, bookings: [] })
    return empty({ success: true })
  })

  await page.route("**/api/chat/conversations*", async (route) => {
    const last = store[store.length - 1]
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        conversations: [
          {
            id: canonical,
            otherUserId: other.id,
            otherName: other.name,
            otherImage: null,
            otherRole: other.role,
            lastText: last?.text || "",
            lastSenderId: last?.senderId || null,
            lastAt: last?.createdAt || new Date().toISOString(),
            unread: store.filter((m) => m.senderId === other.id && !m.read).length,
          },
        ],
      }),
    })
  })

  await page.route("**/api/chat*", async (route) => {
    const req = route.request()
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) })
    if (req.method() === "POST") {
      const body = (req.postDataJSON() || {}) as { conversationId?: string; recipientId?: string; text?: string }
      const msg: MockMsg = {
        id: `db-${Date.now()}`,
        conversationId: body.conversationId || canonical,
        senderId: me.id,
        senderName: me.name,
        text: body.text || "",
        createdAt: new Date().toISOString(),
        read: false,
      }
      store.push(msg)
      posts.push({ recipientId: String(body.recipientId || ""), text: String(body.text || "") })
      return json({ success: true, message: msg, conversationId: msg.conversationId })
    }
    if (req.method() === "PATCH") {
      for (const m of store) if (m.senderId !== me.id) m.read = true
      return json({ success: true })
    }
    // GET history
    const url = new URL(req.url())
    const cid = url.searchParams.get("conversationId") || canonical
    return json({
      success: true,
      conversationId: cid,
      messages: store.filter((m) => m.conversationId === cid || cid === canonical).map((m) => ({ ...m, conversationId: cid })),
      nextCursor: null,
    })
  })

  return { posts, canonical }
}

test.describe("chat flows (mocked APIs)", () => {
  test("customer deep-link opens thread, shows pujari name+message, sends HI with correct recipient", async ({ page }) => {
    const { posts } = await setupMocks(page, CUSTOMER)
    await page.goto(`/dashboard/chat?with=${PUJARI.id}&name=${encodeURIComponent(PUJARI.name)}`)
    await expect(page.getByRole("button", { name: new RegExp(`Video call with ${PUJARI.name}`) })).toBeVisible()
    await expect(page.locator("p.whitespace-pre-wrap", { hasText: "Namaste, how can I help?" })).toBeVisible()
    await page.getByLabel("Type a message").fill("HI from customer")
    await page.getByRole("button", { name: "Send message" }).click()
    await expect(page.locator("p.whitespace-pre-wrap", { hasText: "HI from customer" })).toBeVisible()
    expect(posts).toEqual([{ recipientId: PUJARI.id, text: "HI from customer" }])
    // Reload: persisted message must come back from history (not vanish)
    await page.reload()
    await expect(page.getByRole("button", { name: new RegExp(`Video call with ${PUJARI.name}`) })).toBeVisible()
    await expect(page.locator("p.whitespace-pre-wrap", { hasText: "HI from customer" })).toBeVisible()
  })

  test("pujari deep-link opens thread with customer name and sends to customer", async ({ page }) => {
    const { posts } = await setupMocks(page, PUJARI)
    await page.goto(`/dashboard/pujari/chat?with=${CUSTOMER.id}&name=${encodeURIComponent(CUSTOMER.name)}`)
    await expect(page.getByRole("button", { name: new RegExp(`Video call with ${CUSTOMER.name}`) })).toBeVisible()
    await expect(page.locator("p.whitespace-pre-wrap", { hasText: "Namaste, how can I help?" })).toBeVisible()
    await page.getByLabel("Type a message").fill("HI from pujari")
    await page.getByRole("button", { name: "Send message" }).click()
    await expect(page.locator("p.whitespace-pre-wrap", { hasText: "HI from pujari" })).toBeVisible()
    expect(posts).toEqual([{ recipientId: CUSTOMER.id, text: "HI from pujari" }])
  })

  test("inbox item tap opens the conversation", async ({ page }, testInfo) => {
    await setupMocks(page, CUSTOMER)
    await page.goto("/dashboard/chat")
    const item = page.getByRole("button", { name: new RegExp(PUJARI.name) })
    await expect(item.first()).toBeVisible()
    await item.first().click()
    await expect(page.locator("p.whitespace-pre-wrap", { hasText: "Namaste, how can I help?" })).toBeVisible()
    void testInfo
  })

  test("logged-out chat deep link is preserved across login (next param)", async ({ page }) => {
    await setupMocks(page, CUSTOMER)
    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, user: null }) })
    })
    await page.goto(`/dashboard/chat?with=${PUJARI.id}&name=${encodeURIComponent(PUJARI.name)}`)
    await expect(page).toHaveURL(/\/auth\/login\?next=/, { timeout: 15_000 })
    expect(decodeURIComponent(page.url())).toContain(`/dashboard/chat?with=${PUJARI.id}`)
  })

  test("bookings Message button lands in chat with the pujari", async ({ page }) => {
    const { posts } = await setupMocks(page, CUSTOMER)
    // Override bookings GET with one assigned booking (specific handler registered later wins)
    await page.route("**/api/bookings*", async (route) => {
      if (route.request().method() !== "GET") return route.continue()
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          bookings: [
            {
              id: "booking-1",
              customerId: CUSTOMER.id,
              pujariId: "puj-profile-1",
              pujari: { id: "puj-profile-1", userId: PUJARI.id, user: { id: PUJARI.id, name: PUJARI.name } },
              customer: { name: CUSTOMER.name, email: CUSTOMER.email },
              service: { id: "svc-1", name: "Ganesh Puja", slug: "ganesh-puja" },
              fare: 2100,
              status: "PENDING",
              scheduledTime: new Date(Date.now() + 86400000).toISOString(),
              address: "Mumbai",
              createdAt: new Date().toISOString(),
            },
          ],
        }),
      })
    })
    await page.goto("/dashboard/bookings")
    const msgBtn = page.getByRole("button", { name: /Message/i }).first()
    await expect(msgBtn).toBeVisible()
    await msgBtn.click()
    // 15s: cold dev server may be compiling the /dashboard/chat route on navigation
    await expect(page).toHaveURL(new RegExp(`/dashboard/chat\\?with=${PUJARI.id}`), { timeout: 15_000 })
    await expect(page.getByRole("button", { name: new RegExp(`Video call with ${PUJARI.name}`) })).toBeVisible()
    await expect(page.locator("p.whitespace-pre-wrap", { hasText: "Namaste, how can I help?" })).toBeVisible()
    void posts
  })

  test("unassigned booking shows Find pujari instead of a dead Message link", async ({ page }) => {
    await setupMocks(page, CUSTOMER)
    await page.route("**/api/bookings*", async (route) => {
      if (route.request().method() !== "GET") return route.continue()
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          bookings: [
            {
              id: "booking-unassigned",
              customerId: CUSTOMER.id,
              pujariId: null,
              pujari: null,
              customer: { name: CUSTOMER.name, email: CUSTOMER.email },
              service: { id: "svc-1", name: "Ganesh Puja", slug: "ganesh-puja" },
              fare: 6000,
              status: "PENDING",
              scheduledTime: new Date(Date.now() + 86400000).toISOString(),
              address: "Mumbai",
              createdAt: new Date().toISOString(),
            },
          ],
        }),
      })
    })
    await page.goto("/dashboard/bookings")
    const findBtn = page.getByRole("button", { name: /Find pujari/i }).first()
    await expect(findBtn).toBeVisible()
    await findBtn.click()
    await expect(page).toHaveURL(/\/search/, { timeout: 15_000 })
  })
})
