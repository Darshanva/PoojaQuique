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

test("landing has no back button; public pages have exactly one", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator(BACK)).toHaveCount(0)
  for (const route of PUBLIC_ROUTES) {
    await page.goto(route, { waitUntil: "load" })
    await expect(page).toHaveURL(new RegExp(`${route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/?$`))
    await expect(page.locator(BACK)).toHaveCount(1, `expected one visible back button on ${route}`)
  }
})

test("back button returns to previous in-app page", async ({ page }) => {
  await page.goto("/")
  await page.locator('a[href="/services"]:visible').first().click()
  await expect(page).toHaveURL(/\/services$/)
  await page.locator(BACK).first().click()
  await expect(page).toHaveURL(/\/$/)
})

test("back button is keyboard accessible", async ({ page }) => {
  await page.goto("/about")
  const back = page.locator(BACK).first()
  await back.focus()
  await expect(back).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/$/)
})

test("no-history fallback on public page is landing", async ({ page }) => {
  await page.goto("/muhurtham")
  await page.evaluate(() => history.replaceState({ ...history.state, idx: 0 }, ""))
  await page.locator(BACK).first().click()
  await expect(page).toHaveURL(/\/$/)
})

for (const role of ["devotee", "pujari", "admin"] as const) {
  test(`dashboard back fallback is role-appropriate (${role})`, async ({ page }) => {
    await mockAuth(page, role)
    const sub = role === "devotee" ? "/dashboard/settings" : role === "pujari" ? "/dashboard/pujari/services" : "/dashboard/admin/bookings"
    const home = role === "devotee" ? "/dashboard" : role === "pujari" ? "/dashboard/pujari" : "/dashboard/admin"
    await page.goto(sub)
    const back = page.locator(BACK)
    await expect(back).toHaveCount(1)
    await page.evaluate(() => history.replaceState({ ...history.state, idx: 0 }, ""))
    await back.first().click()
    await expect(page).toHaveURL(new RegExp(`${home}/?$`))
  })
}

test("dashboard overview has no duplicate back button", async ({ page }) => {
  await mockAuth(page, "devotee")
  await page.goto("/dashboard/bookings")
  await expect(page.locator(BACK)).toHaveCount(1)
  await page.goto("/dashboard")
  await expect(page.locator(BACK)).toHaveCount(0)
})
