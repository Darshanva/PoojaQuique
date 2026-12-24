import { test, expect } from "@playwright/test"

test("home loads", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveTitle(/PujaQuick/i)
})

test("search page loads", async ({ page }) => {
  await page.goto("/search")
  await expect(page.getByRole("heading", { name: /find your perfect pujari/i })).toBeVisible()
})

test("service detail loads", async ({ page }) => {
  await page.goto("/services/ganesh-puja")
  // 30s: dev server may still be compiling this route's client chunks when
  // several projects hit it in parallel (cold start); the catalog fallback
  // resolves the heading as soon as hydration completes.
  await expect(page.getByRole("heading", { name: /ganesh puja/i })).toBeVisible({ timeout: 30_000 })
})

test("booking page loads", async ({ page }) => {
  await page.goto("/booking?service=Ganesh%20Puja")
  await expect(page.locator("body")).toContainText(/book/i)
})

test("login page loads", async ({ page }) => {
  await page.goto("/auth/login")
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible()
})

test("customer login and dashboard", async ({ page }) => {
  test.skip(!process.env.E2E_CUSTOMER_EMAIL || !process.env.E2E_CUSTOMER_PASSWORD, "E2E_CUSTOMER_EMAIL/PASSWORD not set");
  await page.goto("/auth/login")
  await page.getByRole("tab", { name: "Email" }).click()
  await page.getByRole("textbox", { name: "Email Address" }).fill(process.env.E2E_CUSTOMER_EMAIL || "")
  await page.getByRole("textbox", { name: "Password" }).fill(process.env.E2E_CUSTOMER_PASSWORD || "")
  await page.getByRole("button", { name: "Sign In" }).click()
  await page.waitForURL("**/dashboard")
  await expect(page.locator("body")).toContainText(/namaste|dashboard/i)
})

test("ai shastri page works", async ({ page }) => {
  await page.goto("/ai-shastri")
  await expect(page.getByRole("heading", { name: /ai shastri/i })).toBeVisible()
  await page.getByPlaceholder("Ask AI Shastri...").fill("Recommend Ganesh Puja")
  await page.getByRole("button", { name: "Send" }).click()
  await expect(page.locator("body")).toContainText(/Ganesh|pujari|recommend/i)
})

test("muhurtham page works", async ({ page }) => {
  await page.goto("/muhurtham")
  await expect(page.getByRole("heading", { name: /muhurtham finder/i })).toBeVisible()
  await page.getByRole("button", { name: /find muhurtham/i }).click()
  await expect(page.locator("body")).toContainText(/Score|Recommended slots/i)
})
