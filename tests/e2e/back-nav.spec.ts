import { expect, test, type Page } from "@playwright/test"

const PUBLIC_ROUTES = ["/services", "/search", "/muhurtham", "/ai-shastri", "/booking", "/auth/login", "/about", "/contact", "/services/ganesh-puja"]

async function mockAuth(page: Page, role: "devotee" | "pujari" | "admin") {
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
}

const BACK = 'button[aria-label="Back"]:visible'

// Production-scale pages can exceed the 30s default under parallel load.
test.beforeEach(() => {
  test.setTimeout(120_000)
})

/** The custom top back button is tablet/desktop only — mobile uses the bottom tab bar. */
const isMobileProject = (name: string) => name === "mobile"

/** Production navigations occasionally abort under parallel load; retry once. */
async function gotoRetry(page: import("@playwright/test").Page, url: string) {
  try {
    await page.goto(url, { waitUntil: "domcontentloaded" })
  } catch {
    await page.goto(url, { waitUntil: "domcontentloaded" })
  }
}

test("landing has no back button; public pages have exactly one (none on mobile)", async ({ page }, testInfo) => {
  await page.goto("/")
  await expect(page.locator(BACK)).toHaveCount(0)
  for (const route of PUBLIC_ROUTES) {
    await page.goto(route, { waitUntil: "load" })
    await expect(page).toHaveURL(new RegExp(`${route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/?$`))
    if (isMobileProject(testInfo.project.name)) {
      await expect(page.locator(BACK)).toHaveCount(0, `mobile must not show the custom back button on ${route}`)
    } else {
      await expect(page.locator(BACK)).toHaveCount(1, { timeout: 30_000 })
    }
  }
})

test("back button returns to previous in-app page", async ({ page }, testInfo) => {
  test.skip(isMobileProject(testInfo.project.name), "mobile has no custom back button")
  await page.goto("/")
  // Click may land before hydration attaches handlers on a cold page; retry until navigation happens.
  await expect(async () => {
    if (!/\/services$/.test(page.url())) {
      await page.locator('a[href="/services"]:visible').first().click().catch(() => null)
    }
    await expect(page).toHaveURL(/\/services$/, { timeout: 3000 })
  }).toPass({ timeout: 30_000 })
  await page.locator(BACK).first().click()
  await expect(page).toHaveURL(/\/$/)
})

test("back button is keyboard accessible", async ({ page }, testInfo) => {
  test.skip(isMobileProject(testInfo.project.name), "mobile has no custom back button")
  await page.goto("/about")
  const back = page.locator(BACK).first()
  await back.focus()
  await expect(back).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/$/)
})

test("no-history fallback on public page is landing", async ({ page }, testInfo) => {
  test.skip(isMobileProject(testInfo.project.name), "mobile has no custom back button")
  await page.goto("/muhurtham")
  await page.evaluate(() =>
    history.replaceState({ ...(history.state ?? {}), idx: 0, __pujaquickNavDepth: 0 }, "")
  )
  await page.locator(BACK).first().click()
  await expect(page).toHaveURL(/\/$/)
})

for (const role of ["devotee", "pujari", "admin"] as const) {
  test(`dashboard back fallback is role-appropriate (${role})`, async ({ page }, testInfo) => {
    await mockAuth(page, role)
    const sub = role === "devotee" ? "/dashboard/settings" : role === "pujari" ? "/dashboard/pujari/services" : "/dashboard/admin/bookings"
    const home = role === "devotee" ? "/dashboard" : role === "pujari" ? "/dashboard/pujari" : "/dashboard/admin"
    await gotoRetry(page, sub)
    if (isMobileProject(testInfo.project.name)) {
      // Mobile: no custom top back button anywhere in the dashboard shell.
      await expect(page.locator(BACK)).toHaveCount(0)
      return
    }
    const back = page.locator(BACK)
    await expect(back).toHaveCount(1, { timeout: 30_000 })
    await page.evaluate(() =>
      history.replaceState({ ...(history.state ?? {}), idx: 0, __pujaquickNavDepth: 0 }, "")
    )
    await back.first().click()
    await expect(page).toHaveURL(new RegExp(`${home}/?$`), { timeout: 20_000 })
  })
}

test("dashboard overview has no duplicate back button", async ({ page }, testInfo) => {
  await mockAuth(page, "devotee")
  await gotoRetry(page, "/dashboard/bookings")
  if (isMobileProject(testInfo.project.name)) {
    await expect(page.locator(BACK)).toHaveCount(0)
    await gotoRetry(page, "/dashboard")
    await expect(page.locator(BACK)).toHaveCount(0)
    return
  }
  await expect(page.locator(BACK)).toHaveCount(1, { timeout: 30_000 })
  await gotoRetry(page, "/dashboard")
  await expect(page.locator(BACK)).toHaveCount(0)
})
