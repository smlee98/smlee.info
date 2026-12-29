import assert from "node:assert/strict"
import fs from "node:fs"
import { createRequire } from "node:module"

const require = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)
const { chromium } = require("playwright-core")
fs.mkdirSync(".omx/hero", { recursive: true })

const b = await chromium.launch({
  executablePath:
    process.env.BROWSER_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
for (const extra of [
  { viewport: { width: 1280, height: 850 } },
  {
    viewport: { width: 390, height: 844 },
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  },
]) {
  const p = await b.newPage(extra)
  const errors = []
  p.on("pageerror", (e) => errors.push(e.message))
  for (const slug of [
    "area-chart",
    "bar-chart",
    "chart-tooltip",
    "composed-chart",
    "line-chart",
    "pie-chart",
    "radar-chart",
    "radial-chart",
  ]) {
    await p.goto(
      (process.env.COMPONENTS_URL || "http://127.0.0.1:3174/components") +
        "?component=" +
        slug,
      { waitUntil: "networkidle" }
    )
    const demo = p.locator("[data-ui-demo=" + slug + "]")
    const group = demo.locator('[role="group"][aria-labelledby][tabindex="0"]')
    await group.waitFor()
    await p.waitForTimeout(300)
    await group.press("Home")
    await demo.getByRole("status").waitFor()
    const value = (await demo.getByRole("status").textContent()).trim()
    assert.match(value, /^(월|문서|사용성)/)
    await group.press("ArrowRight")
    const next = (await demo.getByRole("status").textContent()).trim()
    assert.notEqual(value, next)
    if (slug === "bar-chart") assert.match(next, /-12/)
    assert.equal(
      await demo.getByRole("table").locator("tbody tr").count(),
      ["pie-chart", "radial-chart"].includes(slug) ? 3 : 5
    )
    if (["area-chart", "pie-chart", "radar-chart"].includes(slug))
      await p.screenshot({
        path: ".omx/hero/local-" + slug + "-" + extra.viewport.width + ".png",
      })
    await group.press("Escape")
    await demo.getByRole("status").waitFor({ state: "hidden" })
    const legend = demo.getByRole("button", { name: / 표시$/ }).first()
    const key = await legend.getAttribute("aria-label")
    await legend.press("Space")
    assert.equal(await legend.getAttribute("aria-pressed"), "false")
    const grid = demo.getByRole("table")
    if (["pie-chart", "radial-chart"].includes(slug))
      assert.equal(await grid.locator("tbody tr").count(), 2)
    else
      assert.equal(
        await grid
          .getByRole("columnheader", {
            name: key?.replace(/ 표시$/, ""),
            exact: true,
          })
          .count(),
        0
      )
    await legend.press("Space")
    assert.equal(await legend.getAttribute("aria-pressed"), "true")
    if (slug === "area-chart" && extra.viewport.width === 1280) {
      const slot = await demo
        .locator("svg rect[fill=transparent]")
        .nth(2)
        .boundingBox()
      await p.mouse.move(slot.x + slot.width / 2, slot.y + 20)
      assert.match(await demo.getByRole("status").textContent(), /^수/)
      await p.mouse.move(5, 5)
      await demo.getByRole("status").waitFor({ state: "hidden" })
    }
    console.log(extra.viewport.width, slug, next)
  }
  assert.deepEqual(errors, [])
  await p.close()
}
await b.close()
