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
  await expect(page.getByRole("heading", { name: /ganesh puja/i })).toBeVisible()
  await expect(page.getByRole("button", { name: /book now/i }).first()).toBeVisible()
})

test("booking page loads", async ({ page }) => {
  await page.goto("/booking?service=Ganesh%20Puja")
  await expect(page.locator("body")).toContainText(/book/i)
})

test("login page loads", async ({ page }) => {
  await page.goto("/auth/login")
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible()
})

test("demo customer login and dashboard", async ({ page }) => {
  await page.goto("/auth/login")
  await page.getByRole("tab", { name: "Email" }).click()
  await page.getByRole("textbox", { name: "Email Address" }).fill("customer@demo.com")
  await page.getByRole("textbox", { name: "Password" }).fill("demo1234")
  await page.getByRole("button", { name: "Sign In" }).click()
  await page.waitForURL("**/dashboard")
  await expect(page.locator("body")).toContainText(/namaste|dashboard/i)
})
