import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const browser = await launchBrowser()
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  for (const [name, slug, document, child] of [
    ["Switch", "switch", false],
    ["Tabs", "tabs", false],
    ["ColorPicker", "color-picker", false],
    ["RadioButtonGroup", "radio-group", false, "radio-button-group"],
    ["NumberStepper", "number-field", false, "number-stepper"],
    ["BookmarkButton", "bookmark-button", true],
    ["NumberRoll", "number-roll", true],
    ["ProgressRing", "progress-ring", true],
  ]) {
    await page.goto(site + "/components")
    await page.locator("[data-gallery-ready=true]").waitFor()
    await page
      .locator("[data-slot=command-menu-trigger]:visible")
      .first()
      .click()
    const input = page.locator("[cmdk-input]")
    assert.equal(await input.inputValue(), "")
    await input.fill(name)
    const result = page.locator("[cmdk-item][aria-selected=true]")
    const text = document ? name : "‘" + name + "’ 검색 결과 보기"
    await result.filter({ hasText: text }).waitFor({ timeout: 6000 })
    await input.press("Enter")
    await page.waitForURL((url) =>
      document
        ? url.pathname === "/components/" + slug
        : url.pathname === "/components" && url.searchParams.get("q") === name
    )
    if (!document) {
      await page.waitForFunction(
        (term) =>
          document.querySelector("[data-gallery-search]")?.value === term,
        name
      )
      await page.locator('[data-demo="' + slug + '"]').waitFor()
    }
    if (child) {
      const link = page.locator('[data-demo="' + slug + '"] .showcase-caption')
      assert.equal(
        new URL(await link.getAttribute("href"), site).pathname,
        "/components/view/" + child
      )
      await link.click()
      await page.waitForURL(
        (url) => url.pathname === "/components/view/" + child
      )
      await page.locator(".showcase-detail").waitFor()
      await page.getByRole("button", { name: "목록으로", exact: true }).click()
      await link.and(page.locator(":focus")).waitFor()
      assert.equal(
        await page.locator("[data-gallery-search]").inputValue(),
        name
      )
    }
    console.log("PASS", name)
  }
} finally {
  await browser.close()
}
