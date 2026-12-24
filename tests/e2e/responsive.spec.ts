import { test, expect } from "@playwright/test"

/**
 * Multi-device layout verification.
 * Runs under the mobile / tablet / desktop projects in playwright.config.ts.
 * Core assertion: no public page may overflow horizontally at any viewport —
 * any element extending past the viewport (outside a legitimately scrollable
 * container such as a table region) is a failure.
 */

const PUBLIC_ROUTES = [
  "/",
  "/services",
  "/search",
  "/booking?service=Ganesh%20Puja",
  "/auth/login",
  "/auth/signup",
  "/pricing",
  "/muhurtham",
  "/ai-shastri",
  "/about",
  "/help",
  "/faq",
  "/contact",
  "/blog",
]

async function overflowingElements(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const vw = window.innerWidth
    const offenders: string[] = []
    const els = Array.from(document.querySelectorAll<HTMLElement>("body *"))
    for (const el of els) {
      // Skip dev-only overlays (React Query devtools) injected by the dev server
      if (el.closest(".tsqd-parent-container")) continue
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      if (rect.right <= vw + 1 && rect.left >= -1) continue
      // Skip elements legitimately inside a scroll/clip container (tables, marquees, drawers)
      let node: HTMLElement | null = el
      let contained = false
      while (node && node !== document.body) {
        const ox = getComputedStyle(node).overflowX
        if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") {
          contained = true
          break
        }
        node = node.parentElement
      }
      if (contained) continue
      const tag = el.tagName.toLowerCase()
      const cls = (el.className && typeof el.className === "string" ? el.className : "").slice(0, 80)
      offenders.push(`${tag}.${cls} right=${Math.round(rect.right)} left=${Math.round(rect.left)}`)
      if (offenders.length >= 12) break
    }
    return { vw, scrollWidth: document.documentElement.scrollWidth, offenders }
  })
}

for (const route of PUBLIC_ROUTES) {
  test(`no horizontal overflow at ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: "domcontentloaded" })
    await page.waitForTimeout(1500)
    // Poll until entrance animations settle (framer-motion transforms are transient)
    let result = await overflowingElements(page)
    for (let attempt = 0; attempt < 4 && result.offenders.length > 0; attempt++) {
      await page.waitForTimeout(800)
      result = await overflowingElements(page)
    }
    const { vw, scrollWidth, offenders } = result
    expect(scrollWidth, `scrollWidth ${scrollWidth} > viewport ${vw} on ${route}`).toBeLessThanOrEqual(vw + 1)
    expect(offenders, `overflowing elements on ${route} @${vw}px:\n${offenders.join("\n")}`).toEqual([])
  })
}

test("no text spills out of its container on public pages", async ({ page }) => {
  test.setTimeout(240000)
  const offendersAll: string[] = []
  for (const route of PUBLIC_ROUTES) {
    await page.goto(route, { waitUntil: "domcontentloaded" })
    await page.waitForTimeout(1500)
    const bad = await page.evaluate(() => {
      const out: string[] = []
      const sel = "h1,h2,h3,h4,p,span,a,td,th,li,button,label,strong,small"
      document.querySelectorAll(sel).forEach((el) => {
        const he = el as HTMLElement
        if (he.closest(".tsqd-parent-container")) return
        const txt = Array.from(he.childNodes)
          .filter((n) => n.nodeType === 3)
          .map((n) => (n.textContent || "").trim())
          .join(" ")
          .trim()
        if (!txt || txt.length < 3) return
        const cs = getComputedStyle(he)
        if (cs.textOverflow === "ellipsis") return
        if (cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.overflow === "hidden") return
        if (he.scrollWidth > he.clientWidth + 2) {
          let contained = false
          let n: HTMLElement | null = he.parentElement
          while (n) {
            const ox = getComputedStyle(n).overflowX
            if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") {
              contained = true
              break
            }
            n = n.parentElement
          }
          if (!contained) out.push(`${he.tagName.toLowerCase()} "${txt.slice(0, 50)}" sw=${he.scrollWidth} cw=${he.clientWidth}`)
        }
      })
      return out.slice(0, 10)
    })
    for (const b of bad) offendersAll.push(`${route}: ${b}`)
  }
  expect(offendersAll, `text spilling out of containers:\n${offendersAll.join("\n")}`).toEqual([])
})

test("mobile menu opens, shows city + sign in, and closes", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "desktop", "mobile/tablet only")
  await page.goto("/", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(600)
  const menuBtn = page.getByRole("button", { name: /open menu/i })
  await menuBtn.waitFor()
  // Click may land before React hydration attaches handlers (cold dev server);
  // retry until the menu panel itself is visible. (The button renames to
  // "Close menu" when open, so assert on the panel, not the button.)
  await expect(async () => {
    const open = await page.locator("#mobile-nav-menu").isVisible().catch(() => false)
    if (!open) await page.getByRole("button", { name: /open menu/i }).click()
    await expect(page.locator("#mobile-nav-menu")).toBeVisible({ timeout: 1500 })
  }).toPass({ timeout: 15_000 })
  await expect(page.locator("#mobile-nav-menu select")).toBeVisible()
  await expect(page.getByRole("link", { name: /services/i }).first()).toBeVisible()
  await page.getByRole("button", { name: /close menu/i }).click()
  await expect(page.getByRole("button", { name: /open menu/i })).toBeVisible()
})

test("primary controls meet minimum touch size on mobile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  await page.goto("/", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(800)
  const heights = await page.evaluate(() => {
    const els = Array.from(
      document.querySelectorAll<HTMLElement>('header button, header a, [data-slot="button"]')
    ).filter((el) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    })
    return els.map((el) => Math.round(el.getBoundingClientRect().height))
  })
  expect(heights.length).toBeGreaterThan(0)
  const tooSmall = heights.filter((h) => h < 40)
  expect(tooSmall, `tap targets smaller than 40px: ${tooSmall.join(", ")}`).toEqual([])
})

test("form inputs use >=16px text on mobile (no iOS focus zoom)", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile only")
  await page.goto("/auth/login", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(800)
  const sizes = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLInputElement>("input, select, textarea"))
      .filter((el) => el.getBoundingClientRect().width > 0)
      .map((el) => parseFloat(getComputedStyle(el).fontSize))
  )
  expect(sizes.length).toBeGreaterThan(0)
  for (const size of sizes) expect(size).toBeGreaterThanOrEqual(16)
})

for (const route of ["/", "/services", "/search", "/auth/signup", "/booking?service=Ganesh%20Puja"]) {
  test(`no horizontal overflow at 320px on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(route, { waitUntil: "domcontentloaded" })
    await page.waitForTimeout(1500)
    let result = await overflowingElements(page)
    for (let attempt = 0; attempt < 4 && result.offenders.length > 0; attempt++) {
      await page.waitForTimeout(800)
      result = await overflowingElements(page)
    }
    const { vw, scrollWidth, offenders } = result
    expect(scrollWidth, `scrollWidth ${scrollWidth} > viewport ${vw} on ${route}`).toBeLessThanOrEqual(vw + 1)
    expect(offenders, `overflowing elements on ${route} @320px:\n${offenders.join("\n")}`).toEqual([])
  })
}

for (const route of ["/dashboard", "/dashboard/bookings", "/dashboard/chat", "/dashboard/admin", "/dashboard/pujari"]) {
  test(`no horizontal overflow (gate/redirect) at ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: "domcontentloaded" })
    await page.waitForTimeout(1500)
    let result = await overflowingElements(page)
    for (let attempt = 0; attempt < 3 && result.offenders.length > 0; attempt++) {
      await page.waitForTimeout(800)
      result = await overflowingElements(page)
    }
    const { vw, scrollWidth, offenders } = result
    expect(scrollWidth, `scrollWidth ${scrollWidth} > viewport ${vw} on ${route}`).toBeLessThanOrEqual(vw + 1)
    expect(offenders, `overflowing elements on ${route} @${vw}px:\n${offenders.join("\n")}`).toEqual([])
  })
}

test("all images carry alt text", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(1000)
  const missing = await page.evaluate(() =>
    Array.from(document.querySelectorAll("img"))
      .filter((img) => !img.hasAttribute("alt"))
      .map((img) => img.getAttribute("src")?.slice(0, 80) || "img")
  )
  expect(missing).toEqual([])
})
