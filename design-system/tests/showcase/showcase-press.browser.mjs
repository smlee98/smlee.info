import assert from "node:assert/strict"
import fs from "node:fs"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const b = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const root = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const dir = ".omx/showcase/press"
fs.mkdirSync(dir, { recursive: true })
try {
  for (const reduced of [false, true]) {
    const p = await b.newPage({
      viewport: { width: reduced ? 360 : 1280, height: 900 },
      colorScheme: reduced ? "dark" : "light",
      reducedMotion: reduced ? "reduce" : "no-preference",
    })
    const errors = []
    p.on("pageerror", (error) => errors.push(error.message))
    async function visit(path) {
      await p.goto(root + path, {
        waitUntil: "domcontentloaded",
        timeout: 60_000,
      })
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(500)
    }
    for (const path of ["/components?component=button", "/"]) {
      await visit(path)
      let button
      if (path === "/") {
        button = p.locator('main .lab-button:not([data-size^="icon"])').first()
      } else {
        button = p
          .locator("[data-ui-demo=button] button[data-slot=button]")
          .first()
      }
      await button.waitFor()
      await button.hover()
      await p.evaluate(() =>
        document.documentElement.style.setProperty("--ui-press-scale", "0.97")
      )
      const box = await button.boundingBox()
      await p.mouse.down()
      await p.waitForTimeout(145)
      const scale = await button.evaluate(
        (el) => getComputedStyle(el, "::before").scale
      )
      assert.equal(scale, reduced ? "none" : "0.97", path)
      assert.deepEqual(await button.boundingBox(), box)
      if (path.startsWith("/components"))
        await button.screenshot({ path: dir + "/button-" + reduced + ".png" })
      await p.mouse.move(1, 1)
      await p.mouse.up()
      await p.evaluate(() =>
        document.documentElement.style.removeProperty("--ui-press-scale")
      )
    }
    await visit("/components?component=switch")
    const toggle = p.getByRole("switch", { name: "새 댓글 알림" })
    const thumb = toggle.locator("[data-slot=switch-thumb]")
    const bounds = await toggle.boundingBox()
    const start = await thumb.boundingBox()
    for (let i = 0; i < 3; i++) await toggle.press("Space")
    await p.waitForTimeout(410)
    assert.equal(await toggle.getAttribute("aria-checked"), "false")
    const end = await thumb.boundingBox()
    assert.ok(
      Math.abs(
        end.x - bounds.x - (bounds.x + bounds.width - start.x - start.width)
      ) <= 0.1
    )
    await toggle.screenshot({ path: dir + "/switch-" + reduced + ".png" })
    assert.deepEqual(errors, [])
    await p.close()
  }
  console.log(
    "PASS native/product press token propagation and stable hit areas, rapid switch input, reduced motion"
  )
} finally {
  await b.close()
}
