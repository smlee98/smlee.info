import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const browser = await launchBrowser()
const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const expected = {
  carousel: ["BannerSlide", "CardSlide"],
  "holo-card": ["Tilt3D"],
  card: ["EdgeGlow"],
  loader: ["DotLoader", "RadialDotLoader", "SearchLoader"],
  button: ["ButtonLoader"],
  spinner: ["SpinnerLoader"],
  skeleton: ["Skeleton"],
  "thinking-indicator": ["ThinkingIndicator"],
  "progress-bar": ["ProgressBar"],
  "progress-circle": ["ProgressOval"],
  "bookmark-button": ["BookmarkClick"],
  "toggle-button": ["LikeClick", "GoodClick"],
  "emoji-reaction-button": ["ClickCountUp"],
  "number-value": ["NumberCountUp", "NumberRoll", "NumberSlot"],
}
const promoted = [
  "bottom-tab",
  "check-result",
  "flip-card",
  "text-typing",
  "text-reveal",
  "streaming-text",
  "scroll-header",
  "scroll-reveal",
  "marquee",
]
const legacy = new Set(["bookmark-button", "thinking-indicator"])
const route = (slug) =>
  legacy.has(slug)
    ? "/" + slug
    : slug.startsWith("scenario-")
      ? "?component=" + slug
      : "/view/" + slug
const errors = []
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  })
  page.setDefaultTimeout(9800)
  page.on("pageerror", (e) => errors.push(e.message))
  async function visit(slug) {
    const res = await page.goto(base + route(slug), {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    })
    assert.equal(res.status(), 200)
    await page.locator('[data-gallery-ready="true"]').waitFor()
    if (legacy.has(slug))
      await page
        .getByRole("button", { name: "예제 초기화", exact: true })
        .first()
        .waitFor()
  }
  const links = new Map()
  for (const [scenario, n] of [
    ["scenario-motion", 16],
    ["scenario-feedback", 18],
  ]) {
    await visit(scenario)
    await page.locator("[data-sample-link]").first().waitFor()
    const demos = await page
      .locator("[data-lab]")
      .evaluateAll((nodes) =>
        nodes.map((n) => [
          n.dataset.lab,
          n.parentElement
            .querySelector("a[data-sample-link]")
            ?.getAttribute("href"),
        ])
      )
    assert.equal(demos.length, n)
    for (const [id, href] of demos) {
      if (id === "FloatingMark") {
        assert.equal(href, undefined)
        continue
      }
      assert.ok(href, id)
      links.set(id, { href, scenario })
    }
  }
  assert.equal(links.size, 33)
  for (const slug of promoted) {
    await visit(slug)
    const region = page.locator(".showcase-samples")
    const link = region.getByRole("link")
    await link.waitFor()
    const [scenario, id] = (await link.getAttribute("href")).split("#sample-")
    assert.equal(links.get(id).href, "/components" + route(slug))
    assert.equal(scenario, "/components?component=" + links.get(id).scenario)
    assert.equal(await page.locator("[data-lab]").count(), 0)
  }
  console.log("PASS 34 scenario tiles, 33 mapped destinations, 9 promotions")
  let count = 0
  for (const [slug, ids] of Object.entries(expected)) {
    await page.setViewportSize({ width: count % 2 ? 320 : 1280, height: 900 })
    await visit(slug)
    const aside = page.locator("aside.showcase-samples")
    await aside.waitFor()
    assert.deepEqual(
      await aside
        .locator("[data-sample-toggle]")
        .evaluateAll((els) => els.map((el) => el.dataset.sampleToggle)),
      ids
    )
    for (const id of ids) {
      const { href, scenario } = links.get(id)
      assert.equal(href, "/components" + route(slug))
      const toggle = aside.locator('[data-sample-toggle="' + id + '"]')
      await toggle.press("Enter")
      const preview = aside.locator('[data-lab="' + id + '"]')
      await preview.waitFor()
      assert.equal(await page.locator("[data-lab]").count(), 1)
      const more = aside.locator("details")
      await more.locator("summary").click()
      const parts = await more.locator("pre").allTextContents()
      assert.ok(parts[0].endsWith("/r/demo-" + scenario + ".json"), id)
      assert.ok(parts[1].includes("/examples/" + scenario + '"'))
      assert.ok(parts[1].includes('sample="' + id + '"'))
      if (id === "SearchLoader" || id === "BookmarkClick") {
        for (const [index, button] of (
          await more.getByRole("button").all()
        ).entries()) {
          await button.click()
          await page.waitForFunction(
            async (text) => (await navigator.clipboard.readText()) === text,
            parts[index]
          )
        }
      }
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        ),
        slug
      )
      assert.equal(
        await aside.locator(".showcase-sample-preview a").getAttribute("href"),
        "/components?component=" + scenario + "#sample-" + id
      )
      await toggle.click()
      assert.equal(await page.locator("[data-lab]").count(), 0)
      count++
    }
  }
  assert.equal(count, 20)
  console.log(
    "PASS 20 inline demos, lazy mount/unmount, matching source, registry and clipboard"
  )
  await page.setViewportSize({ width: 1280, height: 900 })
  for (const [owner, slug, expectedValue] of [
    ["number-roll", "number-stepper", "10"],
    ["number-value", "number-field", "10000"],
  ]) {
    const filter =
      owner === "number-roll" ? "?q=NumberStepper" : "?q=NumberField"
    await page.goto(
      base + (owner === "number-roll" ? "/number-roll" : route(owner)) + filter,
      { waitUntil: "domcontentloaded" }
    )
    const example = page.locator(".showcase-samples")
    const toggle = example.locator('[data-numeric="' + slug + '"]')
    await page.locator(".showcase-detail button").first().waitFor()
    await toggle.click()
    const field = example.getByRole("spinbutton")
    await example.getByRole("button", { name: /늘리기/ }).click()
    assert.equal(await field.inputValue(), expectedValue)
    await example.locator(".showcase-sample-preview a").click()
    await page.locator('[data-ui-demo="' + slug + '"] input').waitFor()
    await page.getByRole("button", { name: "목록으로" }).click()
    await page.waitForURL(base + filter)
    assert.equal(
      await page.locator("[data-gallery-search]").inputValue(),
      filter.slice(3)
    )
    // Focus can be lost when the navigation briefly hides the gallery.
    await page.waitForLoadState("networkidle")
    await page.waitForFunction(
      (id) =>
        document.activeElement?.matches(
          '[data-demo="' + id + '"] .showcase-caption'
        ),
      owner
    )
    assert.equal(await page.locator("[data-demo]").count(), 1)
    await page.locator("[data-gallery-search]").clear()
    await page.waitForFunction(
      () => document.querySelectorAll("[data-demo]").length === 148
    )
    assert.equal(await page.locator('[data-demo="' + slug + '"]').count(), 0)
  }
  console.log("PASS bundled numeric controls, legacy addresses and owner focus")
  await visit("carousel")
  const control = page.getByRole("combobox", { name: "이동 방식" })
  await control.click()
  await page.getByRole("option", { name: "배너", exact: true }).click()
  await page.locator('[data-pagination="banner"]').waitFor()
  await page
    .locator("article pre")
    .filter({ hasText: 'pagination = "banner"' })
    .waitFor()
  await visit("bottom-tab")
  await page.locator(".showcase-samples a").click()
  await page.locator("#sample-BottomTab").waitFor()
  await page.locator("#sample-BottomTab").click()
  await page
    .locator('[data-ui-demo="bottom-tab"] [data-slot="lab-bottom-tab"]')
    .waitFor()
  assert.deepEqual(errors, [])
  console.log("PASS carousel pagination and scenario round trip")
} finally {
  await browser.close()
}
