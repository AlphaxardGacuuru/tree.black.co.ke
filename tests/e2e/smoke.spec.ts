import { existsSync } from "node:fs"
import { devices } from "@playwright/test"
import { expect, runAsInstalledApp, test } from "./installed-app"
import type { Page } from "@playwright/test"

const PAGES = [
	"/dashboard",
	"/settings/profile",
	"/settings/security",
	"/settings/appearance",
]

/** Collects uncaught errors and console errors while a page is open. */
function watchErrors(page: Page): string[] {
	const errors: string[] = []

	page.on("pageerror", (error) => errors.push(error.message))
	page.on("console", (message) => {
		if (message.type() === "error") {
			errors.push(message.text())
		}
	})

	return errors
}

/**
 * Inertia rendered the page into its root element, so the screen isn't
 * blank. The page data itself sits in a separate script tag.
 */
async function expectAppRendered(page: Page) {
	await expect(page.locator("#app > *").first()).toBeVisible({ timeout: 15_000 })
}

for (const path of PAGES) {
	test(`${path} opens without errors and fits the phone screen`, async ({ page }) => {
		const errors = watchErrors(page)

		await page.goto(path)
		await expectAppRendered(page)
		await expect(page).toHaveURL(new RegExp(`${path}$`))
		await expect(page.getByRole("navigation").last()).toBeVisible()
		await page.waitForLoadState("networkidle")

		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - window.innerWidth
		)

		expect(overflow, "page is wider than the screen").toBeLessThanOrEqual(0)
		expect(errors).toEqual([])
	})
}

test("the bottom nav moves between pages", async ({ page }) => {
	await page.goto("/settings/profile")
	await expectAppRendered(page)

	const dashboardLink = page
		.locator("nav.max-w-md")
		.getByRole("link", { name: "Dashboard" })

	await dashboardLink.click()
	await expect(page).toHaveURL(/\/dashboard$/)
	await expect(dashboardLink).toHaveAttribute("aria-current", "page")
})

test("signed out visitors are sent to the login page", async ({ browser }) => {
	const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
	await runAsInstalledApp(context)
	const page = await context.newPage()

	await page.goto("/dashboard")
	await expect(page).toHaveURL(/\/login/)

	await context.close()
})

const SIGNED_OUT = { storageState: { cookies: [], origins: [] } }
const SIGNED_IN = { storageState: "tests/e2e/.auth/user.json" }
const INSTALL_HEADING = /Install Black Tree to continue/

const GATED_DEVICES = {
	"iPhone 13": devices["iPhone 13"],
	"Pixel 7": devices["Pixel 7"],
	"iPad Pro 11 landscape": devices["iPad Pro 11 landscape"],
}

for (const [name, device] of Object.entries(GATED_DEVICES)) {
	test(`${name} must install the app before using it in the browser when signed in`, async ({ browser }) => {
		const context = await browser.newContext({ ...device, ...SIGNED_IN })
		const page = await context.newPage()

		for (const path of ["/dashboard", "/settings/profile"]) {
			await page.goto(path)
			await expect(page.getByRole("heading", { name: INSTALL_HEADING })).toBeVisible()
		}

		await context.close()
	})
}

test("pages opened from outside the app still work in a signed in phone's browser", async ({ browser }) => {
	const context = await browser.newContext({ ...devices["iPhone 13"], ...SIGNED_IN })
	const page = await context.newPage()

	for (const path of ["/terms", "/privacy"]) {
		await page.goto(path)
		await expectAppRendered(page)
		await expect(page.getByRole("heading", { name: INSTALL_HEADING })).toHaveCount(0)
	}

	await context.close()
})

test("signed out phones can use the app in the browser", async ({ browser }) => {
	const context = await browser.newContext({ ...devices["iPhone 13"], ...SIGNED_OUT })
	const page = await context.newPage()

	for (const path of ["/", "/login", "/register?ref=someone"]) {
		await page.goto(path)
		await expectAppRendered(page)
		await expect(page.getByRole("heading", { name: INSTALL_HEADING })).toHaveCount(0)
	}

	await context.close()
})

test("desktop browsers are never asked to install", async ({ browser }) => {
	const context = await browser.newContext({ ...devices["Desktop Chrome"], ...SIGNED_OUT })
	const page = await context.newPage()

	await page.goto("/login")
	await expect(page.locator('input[name="email"]')).toBeVisible()
	await expect(page.getByRole("heading", { name: INSTALL_HEADING })).toHaveCount(0)

	await context.close()
})

test("the app still opens offline once the service worker has it", async ({ page, context }) => {
	// The Vite dev server serves unbundled modules the service worker never
	// precaches, so this only means something against built assets.
	test.skip(existsSync("public/hot"), "needs built assets, not `npm run dev`")

	await page.goto("/dashboard")
	await expectAppRendered(page)
	await page.evaluate(() => navigator.serviceWorker.ready)
	// Load once under the service worker's control so it caches the page.
	await page.reload()
	await expectAppRendered(page)

	await context.setOffline(true)
	await page.reload()
	await expectAppRendered(page)
	await context.setOffline(false)
})
