// Exercise navigation with actual pointer/touch interactions, including a lazy,
// variable-height card above the viewport on the way back.
import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const browser = await launchBrowser()
const errors = []
try {
  for (const width of [1440, 768, 390, 320]) {
    const mobile = width < 600
    const p = await browser.newPage({
      viewport: { width, height: 860 },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: mobile ? "reduce" : "no-preference",
      colorScheme: mobile ? "dark" : "light",
    })
    p.setDefaultTimeout(16000)
    p.on("pageerror", (error) => errors.push(error.message))
    const tab = (name) =>
      p.locator("[data-showcase-nav]").getByRole("tab", { name, exact: true })
    const rail = p.locator(".category-rail")
    const category = (name) => rail.getByRole("tab", { name, exact: true })
    const press = (target) => (mobile ? target.tap() : target.click())
    await p.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 })
    await p.locator('[data-gallery-ready="true"]').waitFor()
    assert.equal(await rail.locator("[data-reading]").count(), 0)
    const anchor = p
      .locator('[data-component-group="입력과 편집"] li[data-demo]')
      .first()
    await anchor.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
    await anchor
      .locator(".showcase-frame > :not([data-preview-loading])")
      .first()
      .waitFor()
    await anchor.evaluate((el) =>
      window.scrollBy({
        top: el.getBoundingClientRect().top - 180,
        behavior: "instant",
      })
    )
    await category("입력과 편집")
      .and(p.locator("[data-reading]"))
      .waitFor({ state: "attached" })
    assert.equal(await category("전체").getAttribute("aria-selected"), "true")
    assert.equal(p.url(), base)
    await rail.evaluate((el) => el.scrollTo({ left: 160, behavior: "instant" }))
    const left = await rail.evaluate((el) => el.scrollLeft)
    // Playwright scrolls the sticky target into view before dispatching a click.
    // Compare against what the visitor sees at pointerdown, not before auto-scroll.
    const offset = anchor.evaluate(
      (el) =>
        new Promise((resolve) => {
          window.addEventListener(
            "pointerdown",
            () => resolve(el.getBoundingClientRect().top),
            { once: true }
          )
        })
    )
    await press(tab("블록"))
    await p.waitForURL(base + "/blocks")
    const search = p.getByRole("searchbox", { name: "블록 검색" })
    if (width === 1440) {
      await search.fill("알림")
      await p.waitForURL((url) => url.searchParams.get("q") === "알림")
      await p
        .locator(
          "[data-showcase-item] .showcase-frame > :not([data-preview-loading])"
        )
        .first()
        .waitFor()
      await p.evaluate(() =>
        window.scrollTo({ top: 1080, behavior: "instant" })
      )
      await p.goBack()
      await p.waitForURL(base)
      await anchor.waitFor()
      await p.goForward()
      await p.waitForURL((url) => url.searchParams.get("q") === "알림")
      await search.waitFor()
      await p.waitForLoadState("networkidle")
      assert.ok(Math.abs((await p.evaluate(() => scrollY)) - 1080) < 50)
      await search.clear()
      await p.waitForURL(base + "/blocks")
    }
    await press(category("기록과 협업"))
    await p.waitForURL(base + "/blocks?group=team")
    assert.equal(await p.locator(".block-collection-heading").count(), 0)
    await p
      .locator("[data-block-group] h2.sr-only")
      .waitFor({ state: "attached" })
    await search.fill("검색결과가없는문구")
    await press(p.getByRole("button", { name: "검색어 지우기" }))
    await p.waitForURL(base + "/blocks?group=team")
    assert.equal(await search.inputValue(), "")
    assert.equal(await p.locator("[data-showcase-item]").count(), 6)
    await search.fill("목표")
    await p.waitForURL((url) => url.searchParams.get("q") === "목표")
    await press(tab("컴포넌트"))
    await p.waitForURL(base)
    await p.waitForFunction(
      (y) => {
        const first = document.querySelector(
          '[data-component-group="입력과 편집"] li[data-demo]'
        )
        return first && Math.abs(first.getBoundingClientRect().top - y) < 8
      },
      await offset
    )
    assert.ok(Math.abs((await rail.evaluate((el) => el.scrollLeft)) - left) < 2)
    await press(tab("블록"))
    await p.waitForURL(
      (url) =>
        url.searchParams.get("group") === "team" &&
        url.searchParams.get("q") === "목표"
    )
    assert.equal(await search.inputValue(), "목표")
    const caption = p.locator(
      '[data-showcase-item="block-goal"] .showcase-caption'
    )
    await press(caption)
    await p.waitForURL((url) => url.pathname === "/components/blocks/goal")
    await p
      .locator('link[rel="canonical"][href$="/components/blocks/goal"]')
      .waitFor({ state: "attached" })
    await press(p.getByRole("button", { name: "목록으로", exact: true }))
    await caption.and(p.locator(":focus")).waitFor()
    assert.equal(await search.inputValue(), "목표")
    await press(tab("컴포넌트"))
    await p.waitForURL(base)
    await press(p.getByRole("button", { name: "전체 분류 보기" }))
    const all = p.getByRole("menu", { name: "컴포넌트 분류" })
    await all.waitFor()
    assert.equal(await all.getByRole("menuitemradio").count(), 8)
    await press(all.getByRole("menuitemradio", { name: "대화와 미디어" }))
    await p.waitForURL(
      (url) => url.searchParams.get("group") === "conversation"
    )
    const query = p.getByRole("searchbox", { name: "컴포넌트 검색" })
    await query.fill("button")
    await press(p.getByRole("button", { name: "분류 해제" }))
    await p.waitForURL(
      (url) =>
        !url.searchParams.has("group") && url.searchParams.get("q") === "button"
    )
    await query.press("ArrowDown")
    const result = p.locator(".showcase-caption:focus")
    const first = await result.getAttribute("href")
    await result.press("ArrowDown")
    assert.notEqual(await result.getAttribute("href"), first)
    await result.press("ArrowUp")
    assert.equal(await result.getAttribute("href"), first)
    await result.press("Escape")
    await query.and(p.locator(":focus")).waitFor()
    await query.press("ArrowDown")
    await result.press("Enter")
    await p.waitForURL(new URL(first, base).href)
    await press(p.getByRole("button", { name: "목록으로", exact: true }))
    assert.equal(await result.getAttribute("href"), first)
    assert.equal(await query.inputValue(), "button")
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      )
    )
    // Enter before the filtered list paints must return to the same history
    // entry, not a new URL reconstructed from only the gallery filters.
    await p.goto(base + "?from=internal%20qa&extra=A%2BB&q=copy#kept", {
      waitUntil: "domcontentloaded",
    })
    await p.locator('[data-gallery-ready="true"]').waitFor()
    await query.fill("체크")
    await query.fill("체크박스")
    await p.keyboard.press("Enter")
    await p.waitForURL((url) => url.pathname === "/components/view/checkbox")
    await press(p.getByRole("button", { name: "목록으로", exact: true }))
    await p.locator("[data-demo=checkbox] .showcase-caption:focus").waitFor()
    const restored = new URL(p.url())
    assert.equal(restored.searchParams.get("q"), "체크박스")
    assert.equal(restored.searchParams.get("from"), "internal qa")
    assert.equal(restored.searchParams.get("extra"), "A+B")
    assert.equal(restored.hash, "#kept")

    // A prefetched self-link must not replace the latest filters with the
    // initial query when returning from another exhibit.
    await p.goto(base + "?q=copy", { waitUntil: "domcontentloaded" })
    await p.locator('[data-gallery-ready="true"]').waitFor()
    await query.fill("체크")
    await query.fill("체크박스")
    await press(tab("블록"))
    await search.waitFor()
    await press(tab("컴포넌트"))
    await query.waitFor()
    assert.equal(await query.inputValue(), "체크박스")
    assert.equal(new URL(p.url()).searchParams.get("q"), "체크박스")
    await p.locator("[data-demo=checkbox] .showcase-caption").waitFor()
    // A variant's direct URL belongs to the representative's filtered list.
    await p.goto(base + "/view/radio-button-group?q=RadioButtonGroup", {
      waitUntil: "domcontentloaded",
    })
    await p.locator('[data-gallery-ready="true"]').waitFor()
    await p
      .getByRole("heading", { name: "RadioButtonGroup", exact: true })
      .waitFor()
    await press(p.getByRole("button", { name: "목록으로", exact: true }))
    await p.locator("[data-demo=radio-group] .showcase-caption:focus").waitFor()
    assert.equal(await query.inputValue(), "RadioButtonGroup")
    assert.equal(await p.locator("[data-demo]").count(), 1)
    console.log(
      "PASS reading location, filter recovery, tab and detail restoration",
      width
    )
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
