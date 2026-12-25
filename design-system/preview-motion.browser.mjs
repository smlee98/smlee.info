import assert from "node:assert/strict"
import fs from "node:fs"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const url = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const dir = ".omx/motion-pass/hints"
fs.mkdirSync(dir, { recursive: true })
const errors = []
const page = await browser.newPage({
  viewport: { width: 1440, height: 950 },
  hasTouch: true,
})
page.on("pageerror", (error) => errors.push(error.message))
page.setDefaultTimeout(6500)
await page.addInitScript(() => {
  window.cues = []
  window.inputs = 0
  document.addEventListener("click", () => window.inputs++, true)
  new MutationObserver((records) => {
    for (const row of records) {
      if (row.oldValue === null) window.cues.push(row.target.dataset.demo)
    }
  }).observe(document, {
    subtree: true,
    attributeFilter: ["data-previewing"],
    attributeOldValue: true,
  })
})
const card = (slug) => page.locator('[data-demo="' + slug + '"]')
const active = page.locator("[data-previewing]")
const wait = (ms) => page.waitForTimeout(ms)
async function visit(query = "") {
  await page.mouse.move(1, 1)
  await page.goto(url + query, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  })
  if (!query.startsWith("/"))
    await page.locator('[data-gallery-ready="true"]').waitFor()
}
async function cue(slug) {
  await card(slug).and(active).waitFor()
  assert.equal(await active.count(), 1)
  assert.ok(
    await active.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .some((a) => a.animationName?.startsWith("preview-"))
    ),
    slug
  )
}
async function quiet() {
  assert.equal(await active.count(), 0)
  assert.equal(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => a.animationName?.startsWith("preview-")).length
    ),
    0
  )
}
async function history() {
  return page.evaluate(() => window.cues)
}
try {
  await visit()
  await cue("switch")
  const counts = await page.locator("[data-preview-mode]").evaluateAll((els) =>
    els.reduce((total, el) => {
      const mode = el.dataset.previewMode
      total[mode] = (total[mode] || 0) + 1
      return total
    }, {})
  )
  assert.deepEqual(counts, {
    interactive: 131 + 4 - 2,
    hint: 6,
    manual: 10 + 5,
    static: 13,
  })
  for (const slug of [
    "check-result",
    "marquee",
    "text-typing",
    "text-reveal",
    "streaming-text",
  ]) {
    assert.equal(await card(slug).getAttribute("data-preview-mode"), "manual")
  }
  assert.equal(await page.evaluate(() => window.inputs), 0)
  const toggle = card("switch").getByRole("switch").first()
  assert.equal(await toggle.getAttribute("aria-checked"), "true")
  await toggle.hover()
  await quiet()
  await toggle.click()
  assert.equal(await toggle.getAttribute("aria-checked"), "false")
  await card("switch").locator("[data-show-code]").click()
  const detail = page.locator("[data-detail=true]")
  await detail.getByRole("switch").first().waitFor()
  assert.equal(
    await detail.getByRole("switch").first().getAttribute("aria-checked"),
    "false"
  )
  assert.equal(await page.locator("[data-preview-mode]").count(), 0)
  await page.goBack()
  await toggle.waitFor()
  const search = page.getByRole("searchbox", { name: "컴포넌트 검색" })
  await search.fill("bookmark-button")
  await card("bookmark-button").waitFor()
  await search.fill("switch")
  await toggle.waitFor()
  await wait(850)
  assert.equal(await toggle.getAttribute("aria-checked"), "false")
  assert.deepEqual(await history(), ["switch"])
  console.log(
    "PASS inventory, hover takeover, edit across details and filtering",
    counts
  )

  await visit("?q=tabs")
  await cue("tabs")
  const tabs = card("tabs").getByRole("tab")
  await tabs.first().focus()
  await quiet()
  await page.keyboard.press("ArrowRight")
  await wait(250)
  assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true")
  await visit("?q=number-roll")
  await cue("number-roll")
  const number = card("number-roll")
  const readout = number.locator("[aria-live] .sr-only")
  assert.equal(await readout.innerText(), "1,299")
  await number.getByRole("button", { name: "숫자 늘리기" }).tap()
  await quiet()
  assert.equal(await readout.innerText(), "1,300")
  await number.getByRole("button", { name: "숫자 줄이기" }).tap()
  await wait(650)
  assert.equal(await readout.innerText(), "1,299")
  console.log("PASS keyboard/touch takeover, real selection and digit reversal")

  await visit("/number-roll")
  const stage = page.locator(".showcase-doc-stage")
  const field = stage.getByRole("spinbutton", { name: "숫자" })
  for (const [before, after, up] of [
    ["999", "1,000", true],
    ["0", "-1", false],
  ]) {
    await field.fill(before)
    await field.blur()
    const step = (plus) =>
      stage
        .getByRole("button", { name: plus ? "숫자 늘리기" : "숫자 줄이기" })
        .click()
    const value = stage.locator("[aria-live] .sr-only")
    await step(up)
    assert.equal(await value.innerText(), after)
    await wait(110)
    await step(!up)
    await wait(550)
    assert.equal(await value.innerText(), before)
  }
  await quiet()

  await visit()
  await cue("switch")
  await page.evaluate(() => scrollTo(0, 1600))
  await wait(100)
  await quiet()
  await page.evaluate(() => scrollTo(0, 0))
  await wait(2100)
  assert.equal((await history()).filter((x) => x === "switch").length, 1)
  await quiet()
  await visit()
  await cue("switch")
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    })
    document.dispatchEvent(new Event("visibilitychange"))
  })
  await quiet()
  await wait(800)
  assert.deepEqual(await history(), ["switch"])
  await visit()
  await cue("switch")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await wait(100)
  await quiet()
  await visit()
  await wait(900)
  assert.deepEqual(await history(), [])
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.getByRole("switch", { name: "동작 줄이기" }).click()
  await wait(900)
  await quiet()
  assert.deepEqual(await history(), [])
  console.log(
    "PASS scroll, simulated page visibility, OS and gallery reduction"
  )

  for (const [slug, width] of [
    ["switch", 1440],
    ["tabs", 820],
    ["number-roll", 360],
    ["holo-card", 320],
    ["scroll-shadow", 820],
    ["carousel", 360],
  ]) {
    await page.setViewportSize({ width, height: 900 })
    await visit("?q=" + slug)
    const el = card(slug)
    // A keyword can yield multiple groups. A cue only runs in the viewport.
    await el.evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" })
    )
    await cue(slug)
    await el.evaluate((node) => {
      for (const a of node.getAnimations({ subtree: true })) {
        if (!a.animationName?.startsWith("preview-")) continue
        a.playbackRate = 0.35
        a.currentTime = Number(a.effect.getTiming().duration) * 0.29
      }
    })
    await el.screenshot({ path: dir + "/" + slug + "-motion.png" })
    await wait(1350)
    await quiet()
    assert.deepEqual(await history(), [slug])
    assert.equal(await page.evaluate(() => window.inputs), 0)
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
    await el.screenshot({ path: dir + "/" + slug + "-rest.png" })
  }
  assert.deepEqual(errors, [])
  console.log(
    "PASS all six cue animations, no scripted clicks, one shot, quiet return and narrow widths"
  )
} finally {
  await browser.close()
}
