import { expect, test, type Page } from "@playwright/test"

/**
 * Mobile / tablet / desktop navigation architecture regression suite.
 *
 * Auth is mocked at /api/auth/me (same pattern as back-nav.spec.ts) so the
 * suite runs without seeded accounts: dashboard shells render from the
 * mocked role while data calls degrade to empty states.
 *
 * Device contract:
 * - mobile (<768px): ONE persistent bottom tab bar, no sidebar, no custom
 *   top back button, secondary drawer contains only non-primary features.
 * - tablet (768–1023px): collapsible sidebar, no tab bar, back preserved.
 * - desktop (>=1024px): full sidebar, no tab bar, back preserved.
 */

type Role = "devotee" | "pujari" | "admin"

async function mockAuth(page: Page, role: Role) {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        user: { id: `e2e-${role}`, name: "E2E User", email: "e2e@example.com", role },
      }),
    })
  )
  if (role === "pujari") {
    // Deterministic availability payload so schedule/calendar render without a real account.
    await page.route("**/api/pujari/availability", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          availability: [
            {
              id: "e2e-pujari-profile",
              userId: "e2e-pujari",
              isOnline: true,
              acceptingBookings: true,
              emergencyAvailable: false,
              availability: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({ dayOfWeek, startTime: "08:00", endTime: "20:00", isActive: true })),
            },
          ],
        }),
      })
    )
  }
}

// Next.js cacheComponents keeps previously visited pages mounted display:none
// during/after soft navigation — their (inert) tab bars remain in the DOM, so
// assertions must target the VISIBLE bar only.
const TAB_BAR = '[data-testid="mobile-tab-bar"]:visible'
const DRAWER = '[data-testid="mobile-secondary-drawer"]:visible'
const BACK = 'button[aria-label="Back"]:visible'

async function openDashboard(page: Page, route: string) {
  await page.goto(route, { waitUntil: "domcontentloaded" })
  await page
    .waitForFunction(
      () => {
        if (document.body.innerText.includes("Loading your dashboard")) return false
        const bar = document.querySelector('[data-testid="mobile-tab-bar"]')
        if (bar && bar.getBoundingClientRect().height > 0) return true
        return Array.from(document.querySelectorAll("aside")).some((a) => a.getBoundingClientRect().width > 0)
      },
      { timeout: 45_000 }
    )
    .catch(() => null)
  await page.waitForTimeout(900)
}

async function clickTab(page: Page, key: string) {
  const loc = page.locator(`[data-tab="${key}"]:visible`)
  await loc.first().waitFor({ state: "visible", timeout: 20_000 })
  await page
    .waitForFunction(
      (k) =>
        Array.from(document.querySelectorAll(`[data-tab="${k}"]`)).filter((el) => el.getBoundingClientRect().width > 0)
          .length === 1,
      key,
      { timeout: 8_000 }
    )
    .catch(() => null)
  await loc.first().click()
}

test("customer bottom navigation: tabs navigate, profile sheet reaches secondary pages", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  test.setTimeout(120_000)
  await mockAuth(page, "devotee")
  await openDashboard(page, "/dashboard")
  await expect(page.locator(TAB_BAR)).toBeVisible()
  await expect(page.locator("aside:visible")).toHaveCount(0)

  await clickTab(page, "hub")
  await expect(page).toHaveURL(/\/dashboard\/my-puja-hub/)
  await expect(page.locator(TAB_BAR)).toBeVisible()

  await clickTab(page, "explore")
  await expect(page).toHaveURL(/\/search/)

  await page.goBack()
  await page.waitForTimeout(1200)
  await clickTab(page, "profile")
  await expect(page.locator('[data-testid="mobile-tab-sheet"]:visible')).toBeVisible()
  await page.locator('[data-testid="mobile-tab-sheet"]:visible a[href="/dashboard/family"]').click()
  await expect(page).toHaveURL(/\/dashboard\/family/)
})

test("pujari bottom navigation: bookings tab + schedule availability switch", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  test.setTimeout(120_000)
  await mockAuth(page, "pujari")
  await openDashboard(page, "/dashboard/pujari")
  await expect(page.locator(TAB_BAR)).toBeVisible()

  await clickTab(page, "bookings")
  await expect(page).toHaveURL(/\/dashboard\/pujari\/bookings-earnings/)

  await clickTab(page, "schedule")
  await expect(page.locator('[data-testid="mobile-tab-sheet"]:visible')).toBeVisible()
  const sw = page.locator('[role="switch"][aria-label="Toggle availability"]:visible')
  await expect(sw).toBeVisible()
  await expect(sw).toHaveAttribute("aria-checked", /true|false/)
})

test("admin bottom navigation: alerts and more sheets expose secondary features", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  test.setTimeout(120_000)
  await mockAuth(page, "admin")
  await openDashboard(page, "/dashboard/admin")
  await expect(page.locator(TAB_BAR)).toBeVisible()

  await clickTab(page, "alerts")
  const sheet = page.locator('[data-testid="mobile-tab-sheet"]:visible')
  await expect(sheet).toBeVisible()
  await expect(sheet.locator('a[href="/dashboard/admin/disputes"]')).toBeVisible()
  await expect(sheet.locator('a[href="/dashboard/admin/fraud"]')).toBeVisible()

  await clickTab(page, "more")
  await expect(sheet.locator('a[href="/dashboard/admin/users"]')).toBeVisible()
  await expect(sheet.locator('a[href="/dashboard/admin/payments"]')).toBeVisible()
  await expect(sheet.locator('a[href="/dashboard/admin/settings"]')).toBeVisible()
})

test("secondary drawer contains only non-primary features and closes on Escape/selection", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  test.setTimeout(120_000)
  await mockAuth(page, "devotee")
  await openDashboard(page, "/dashboard")

  await page.getByRole("button", { name: /open menu/i }).click()
  const drawer = page.locator(DRAWER)
  await expect(drawer).toBeVisible()
  // Primary tab destinations must NOT be duplicated in the drawer.
  await expect(drawer.locator('a[href="/dashboard/my-puja-hub"]')).toHaveCount(0)
  await expect(drawer.locator('a[href="/dashboard/chat"]')).toHaveCount(0)
  // Secondary features ARE present.
  await expect(drawer.locator('a[href="/dashboard/rewards-reviews"]')).toBeVisible()
  await expect(drawer.locator('a[href="/dashboard/family"]')).toBeVisible()
  await expect(drawer.locator('a[href="/dashboard/notifications"]')).toBeVisible()

  await page.keyboard.press("Escape")
  await expect(drawer).toHaveCount(0)

  // Reopen and navigate via a secondary item; drawer closes on selection.
  await page.getByRole("button", { name: /open menu/i }).click()
  await page.locator(`${DRAWER} a[href="/dashboard/rewards-reviews"]`).click()
  await expect(page).toHaveURL(/\/dashboard\/rewards-reviews/)
  await expect(page.locator(DRAWER)).toHaveCount(0)
})

test("pujari search keeps the bottom tab bar (public pages reached mid-flow)", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  test.setTimeout(180_000)
  await mockAuth(page, "pujari")
  // Enter search the way users do: from the dashboard chrome.
  await openDashboard(page, "/dashboard/pujari/profile")
  await clickTab(page, "services")
  await page.waitForTimeout(1500)
  await page.goto("/search", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(2500)
  await expect(page.locator(TAB_BAR)).toBeVisible({ timeout: 30_000 })
  await expect(page.locator("aside:visible")).toHaveCount(0)
  // Same for service detail + booking reached from public flows.
  await page.goto("/services/ganesh-puja", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(2000)
  await expect(page.locator(TAB_BAR)).toBeVisible({ timeout: 30_000 })
  // Guests never see the bar — verify in a fresh context without mocked auth.
  const guest = await page.context().browser().newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const guestPage = await guest.newPage()
  await guestPage.goto("/search", { waitUntil: "domcontentloaded" })
  await guestPage.waitForTimeout(2000)
  await expect(guestPage.locator(TAB_BAR)).toHaveCount(0)
  await guest.close()
})

test("tab bar stays fixed and visible after scrolling; no custom back button on mobile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  test.setTimeout(180_000)
  await mockAuth(page, "devotee")
  await openDashboard(page, "/dashboard/my-puja-hub")
  await expect(page.locator(BACK)).toHaveCount(0)

  const bar = page.locator(TAB_BAR)
  await expect(bar).toBeVisible()
  await expect(bar).toHaveCSS("position", "fixed")

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(700)
  await expect(bar).toBeVisible()
  const box = await bar.boundingBox()
  const vp = page.viewportSize()
  expect(box).not.toBeNull()
  expect(vp).not.toBeNull()
  if (box && vp) expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 1)
})

test("mobile booking form renders in-flow step controls without overflow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  test.setTimeout(120_000)
  await page.goto("/booking?service=Ganesh%20Puja", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(2000)
  await expect(page.locator("body")).toContainText(/book/i)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
  // In-flow navigation exists (Continue/Next), independent of any top back button.
  await expect(page.getByRole("button", { name: /continue|next/i }).first()).toBeVisible({ timeout: 15_000 })
})

test("pujari calendar renders and day cells are tappable", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  test.setTimeout(120_000)
  await mockAuth(page, "pujari")
  await openDashboard(page, "/dashboard/pujari/schedule-availability")
  const day = page.getByRole("button", { name: /\d{4}, \d+ bookings/ }).first()
  await expect(day).toBeVisible({ timeout: 20_000 })
  await day.click()
  // Page remains functional after the tap (no crash / blank screen).
  await expect(page.locator("body")).toContainText(/schedule|availability/i)
})

test("tablet: collapsible sidebar visible, tab bar hidden, back preserved", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "tablet", "tablet only")
  test.setTimeout(120_000)
  await mockAuth(page, "devotee")
  await openDashboard(page, "/dashboard/settings")
  await expect(page.locator(TAB_BAR)).toHaveCount(0)
  const readWidths = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll("aside"))
        .map((a) => Math.round(a.getBoundingClientRect().width))
        .filter((w) => w > 0)
    )
  const waitWidths = async (pred: (w: number[]) => boolean) => {
    let last: number[] = []
    for (let i = 0; i < 60; i++) {
      last = await readWidths()
      if (pred(last)) return last
      await page.waitForTimeout(500)
    }
    return last
  }
  const initial = await waitWidths((w) => w.some((x) => x === 76 || x === 248))
  expect(initial.some((x) => x === 76 || x === 248)).toBeTruthy()
  await expect(page.locator(BACK)).toHaveCount(1, { timeout: 30_000 })

  // Expand toggle switches rail <-> full labels.
  const before = initial
  await page.getByRole("button", { name: /expand sidebar|collapse sidebar/i }).click()
  await page.waitForTimeout(600)
  const after = await waitWidths((w) => w.some((x) => x === 248 || x === 76))
  expect(after.some((w) => w === 248 || w === 76)).toBeTruthy()
  expect(after).not.toEqual(before)
})

test("desktop: full sidebar visible, tab bar hidden, back preserved", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "desktop only")
  test.setTimeout(120_000)
  await mockAuth(page, "devotee")
  await openDashboard(page, "/dashboard/settings")
  await expect(page.locator(TAB_BAR)).toHaveCount(0)
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          Array.from(document.querySelectorAll("aside"))
            .map((a) => Math.round(a.getBoundingClientRect().width))
            .filter((w) => w > 0)
        ),
      { timeout: 45_000 }
    )
    .toEqual(expect.arrayContaining([272]))
  await expect(page.locator(BACK)).toHaveCount(1, { timeout: 30_000 })
})
