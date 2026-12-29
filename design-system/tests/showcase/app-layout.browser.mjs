import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const output = ".omx/scenario-promotions/app-layout"
await mkdir(output, { recursive: true })
const measurements = []

try {
  for (const width of [1440, 320]) {
    for (const colorScheme of ["light", "dark"]) {
      const page = await browser.newPage({
        viewport: { width, height: 940 },
        colorScheme,
        isMobile: width === 320,
        hasTouch: width === 320,
      })
      const errors = []
      page.on("pageerror", (error) => errors.push(error.message))
      await page.addInitScript(
        (theme) => (localStorage.theme = theme),
        colorScheme
      )
      await page.goto(site + "/components?component=app-layout", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      })
      const nav = page.getByRole("navigation", { name: "작업 공간 메뉴" })
      const workspace = page.getByRole("region", {
        name: "작업 공간",
        exact: true,
      })
      const toggle = nav.getByRole("button", { name: "메뉴 접기 또는 펼치기" })
      const schedule = nav.getByRole("button", { name: "일정", exact: true })
      await toggle.waitFor()
      assert.equal(await toggle.getAttribute("aria-expanded"), "true")
      await (width === 320 ? toggle.tap() : toggle.press("Enter"))
      assert.equal(await toggle.getAttribute("aria-expanded"), "false")
      const alignment = await nav.getByRole("button").evaluateAll((buttons) =>
        buttons.map((button) => {
          const b = button.getBoundingClientRect()
          const i = button.querySelector("svg").getBoundingClientRect()
          return {
            label: button.getAttribute("aria-label"),
            dx: i.x + i.width / 2 - b.x - b.width / 2,
          }
        })
      )
      measurements.push({ width, colorScheme, alignment })
      await workspace.screenshot({
        path: output + "/" + width + "-" + colorScheme + ".png",
      })
      await (width === 320 ? schedule.tap() : schedule.press("Space"))
      assert.equal(await schedule.getAttribute("aria-current"), "page")
      assert.equal(
        await workspace.getByText("오늘 일정은 없어요.").isVisible(),
        true
      )
      await toggle.click()
      assert.equal(await toggle.getAttribute("aria-expanded"), "true")
      assert.equal(await schedule.innerText(), "일정")
      assert.deepEqual(errors, [])
      await page.close()
    }
  }
  console.log(JSON.stringify(measurements))
  for (const { width, colorScheme, alignment } of measurements) {
    assert.ok(
      alignment.every(({ dx }) => Math.abs(dx) < 1),
      width + " " + colorScheme + " " + JSON.stringify(alignment)
    )
  }
  console.log(
    "PASS AppLayout: collapsed icon centering, keyboard/touch selection and expanded labels"
  )
} finally {
  await browser.close()
}
