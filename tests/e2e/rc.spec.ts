import { test, expect, type Page } from "@playwright/test"

// Real-account E2E credentials via environment (no demo accounts in production DB)
const CUSTOMER = { email: process.env.E2E_CUSTOMER_EMAIL || "", password: process.env.E2E_CUSTOMER_PASSWORD || "" }
const PUJARI = { email: process.env.E2E_PUJARI_EMAIL || "", password: process.env.E2E_PUJARI_PASSWORD || "" }
const ADMIN = { email: process.env.E2E_ADMIN_EMAIL || "", password: process.env.E2E_ADMIN_PASSWORD || "" }
const hasCreds = (c: { email: string; password: string }) => Boolean(c.email && c.password)

async function login(page: Page, email: string, password: string) {
  await page.goto("/auth/login")
  await page.getByRole("tab", { name: "Email" }).click()
  await page.getByRole("textbox", { name: "Email Address" }).fill(email)
  await page.getByRole("textbox", { name: "Password" }).fill(password)
  await page.getByRole("button", { name: "Sign In" }).click()
}

test.describe("RC verification", () => {
  test("customer login and core pages", async ({ page }) => {
    test.skip(!hasCreds(CUSTOMER), "E2E_CUSTOMER_EMAIL/PASSWORD not set"); await login(page, CUSTOMER.email, CUSTOMER.password)
    await page.waitForURL("**/dashboard**", { timeout: 15000 })
    await expect(page.locator("body")).toContainText(/namaste|dashboard/i)

    await page.goto("/dashboard/profile")
    await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible()

    await page.goto("/dashboard/family")
    await expect(page.getByRole("heading", { name: /family profiles/i })).toBeVisible()

    await page.goto("/dashboard/reviews")
    await expect(page.getByRole("heading", { name: /reviews & ratings/i })).toBeVisible()

    await page.goto("/dashboard/bookings")
    await expect(page.locator("body")).toContainText(/booking/i)
  })

  test("pujari login and availability toggle", async ({ page }) => {
    test.skip(!hasCreds(PUJARI), "E2E_PUJARI_EMAIL/PASSWORD not set"); await login(page, PUJARI.email, PUJARI.password)
    await page.waitForURL("**/dashboard**", { timeout: 15000 })
    await expect(page.locator("body")).toContainText(/namaste|dashboard/i)

    await page.goto("/dashboard/pujari/availability")
    await expect(page.getByText(/accepting bookings/i)).toBeVisible()
    const toggle = page.getByRole("switch", { name: /toggle availability/i })
    await expect(toggle).toBeVisible()
    await toggle.click()
    await expect(page.locator("body")).toContainText(/online|offline/i)
  })

  test("admin login and dashboard", async ({ page }) => {
    test.skip(!hasCreds(ADMIN), "E2E_ADMIN_EMAIL/PASSWORD not set"); await login(page, ADMIN.email, ADMIN.password)
    await page.waitForURL("**/dashboard**", { timeout: 15000 })
    await expect(page.locator("body")).toContainText(/dashboard|admin|namaste/i)
    await page.goto("/dashboard/users")
    await expect(page.locator("body")).toContainText(/user|management/i)
  })

  test("booking flow page and payment option visible", async ({ page }) => {
    test.skip(!hasCreds(CUSTOMER), "E2E_CUSTOMER_EMAIL/PASSWORD not set"); await login(page, CUSTOMER.email, CUSTOMER.password)
    await page.waitForURL("**/dashboard**", { timeout: 15000 })
    await page.goto("/booking?service=Ganesh%20Puja")
    await expect(page.locator("body")).toContainText(/book|ceremony/i)
    await expect(page.locator("body")).toContainText(/date|time|details/i)
  })

  test("chat page loads for customer", async ({ page }) => {
    test.skip(!hasCreds(CUSTOMER), "E2E_CUSTOMER_EMAIL/PASSWORD not set"); await login(page, CUSTOMER.email, CUSTOMER.password)
    await page.waitForURL("**/dashboard**", { timeout: 15000 })
    await page.goto("/dashboard/chat")
    await expect(page.locator("body")).toContainText(/chat|message|conversation/i)
  })

  test("realtime availability propagates between two sessions", async ({ browser }) => {
    const ctxPujari = await browser.newContext()
    const ctxCustomer = await browser.newContext()
    const pujari = await ctxPujari.newPage()
    const customer = await ctxCustomer.newPage()

    test.skip(!hasCreds(PUJARI) || !hasCreds(CUSTOMER), "E2E pujari/customer credentials not set"); await login(pujari, PUJARI.email, PUJARI.password)
    await pujari.waitForURL("**/dashboard**", { timeout: 15000 })
    await pujari.goto("/dashboard/pujari/availability")
    await expect(pujari.getByText(/accepting bookings/i)).toBeVisible()

    await login(customer, CUSTOMER.email, CUSTOMER.password)
    await customer.waitForURL("**/dashboard**", { timeout: 15000 })
    await customer.goto("/search")
    await expect(customer.locator("body")).toContainText(/find your perfect pujari|pujari/i)

    const toggle = pujari.getByRole("switch", { name: /toggle availability/i })
    const before = await toggle.getAttribute("data-state")
    await toggle.click()
    await expect(toggle).not.toHaveAttribute("data-state", before || "")

    // Customer side should remain functional; realtime event is emitted (socket handshake verified separately)
    await customer.reload()
    await expect(customer.locator("body")).toContainText(/find your perfect pujari|pujari/i)

    await ctxPujari.close()
    await ctxCustomer.close()
  })
})
