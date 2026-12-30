import assert from "node:assert/strict"
import fs from "node:fs"

import { launchBrowser } from "../shared/browser.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const dir = process.env.SML_REVIEW_DIR ?? ".omx/showcase"
const total = 69
fs.mkdirSync(dir, { recursive: true })
const browser = await launchBrowser()
const featured = [
  "bookmark-button",
  "switch",
  "number-roll",
  "tabs",
  "progress-ring",
  "color-picker",
]
const docs = new Set(["bookmark-button", "number-roll", "progress-ring"])
const names = {
  "bookmark-button": "BookmarkButton",
  switch: "Switch",
  "number-roll": "NumberRoll",
  tabs: "Tabs",
  "progress-ring": "ProgressRing",
  "color-picker": "ColorPicker",
}
try {
  for (const width of [1440, 360]) {
    for (const theme of ["light", "dark"]) {
      const mobile = width === 360
      const page = await browser.newPage({
        viewport: { width, height: mobile ? 800 : 980 },
        isMobile: mobile,
        hasTouch: mobile,
        colorScheme: theme,
        reducedMotion: mobile ? "reduce" : "no-preference",
      })
      page.setDefaultTimeout(12000)
      const errors = []
      page.on("response", (r) => {
        if (r.status() >= 400) console.error(r.status(), r.url())
      })
      page.on("pageerror", (e) => errors.push(e.message))
      page.on("console", (m) => {
        if (m.type() === "error")
          errors.push(`${m.location().url}: ${m.text().slice(0, 240)}`)
      })
      await page.addInitScript((t) => (localStorage.theme = t), theme)
      await page.goto(site + "/", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      })
      const home = page.locator("#components")
      const card = (slug) => home.locator('[data-demo="' + slug + '"]')
      const hit = (el) => (mobile ? el.tap() : el.click())
      await home.locator("h2").waitFor({ state: "attached" })
      await page.evaluate(() => document.fonts.ready)
      assert.equal(
        await home.locator("[data-preview-mode], [data-previewing]").count(),
        0
      )
      assert.match(
        await home.locator("h2").innerText(),
        new RegExp("컴포넌트\\s*\\(" + total + "\\)")
      )
      assert.deepEqual(
        await home
          .locator("[data-demo]")
          .evaluateAll((els) => els.map((el) => el.dataset.demo)),
        featured
      )
      assert.equal(await home.locator("[data-preview-loading]").count(), 6)
      const rect = await home.boundingBox()
      await home.evaluate((el) =>
        el.scrollIntoView({ block: "start", behavior: "instant" })
      )
      for (const slug of featured) {
        const item = card(slug)
        await item.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" })
        )
        await item
          .locator(".showcase-frame :is(button,[role=slider])")
          .first()
          .waitFor()
        const href = docs.has(slug)
          ? "/components/" + slug
          : "/components/view/" + slug
        const caption = item.locator("a.showcase-caption")
        assert.equal(await caption.getAttribute("href"), href)
        assert.equal((await caption.textContent()).trim(), names[slug])
        assert.equal(
          await caption
            .locator("svg.lucide-arrow-up-right[aria-hidden=true]")
            .count(),
          1
        )
        assert.ok(
          await item.evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
          slug + " overflow"
        )
      }
      assert.equal(
        await home
          .locator("[data-slot=demo-controls], [data-show-code]")
          .count(),
        0
      )
      assert.ok(
        Math.abs((await home.boundingBox()).height - rect.height) < 1,
        "loading shifted the section"
      )
      assert.equal(
        await home
          .locator(".showcase-grid")
          .evaluate(
            (n) => getComputedStyle(n).gridTemplateColumns.split(" ").length
          ),
        mobile ? 1 : 2
      )
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth
        ),
        0
      )
      await home.evaluate((el) =>
        el.scrollIntoView({ block: "start", behavior: "instant" })
      )
      await page.mouse.move(1, 1)
      await page.waitForTimeout(400)
      await home.screenshot({
        path: dir + "/home-" + theme + "-" + width + ".png",
      })
      const bookmark = card("bookmark-button").getByRole("button", {
        name: "북마크",
      })
      await hit(bookmark)
      assert.equal(await bookmark.getAttribute("aria-pressed"), "false")
      const toggle = card("switch").getByRole("switch", {
        name: "새 댓글 알림",
      })
      await hit(toggle)
      assert.equal(await toggle.getAttribute("aria-checked"), "false")
      await hit(card("number-roll").getByRole("button", { name: "1 더하기" }))
      assert.match(
        await card("number-roll").locator("[aria-live=polite]").innerText(),
        /1,300/
      )
      await hit(card("tabs").getByRole("tab", { name: "설정" }))
      await card("tabs")
        .getByText(/팀에 알림을\s*보낼 조건을 정해요./)
        .waitFor()
      const progress = card("progress-ring")
      await progress.getByRole("slider").press("ArrowRight")
      assert.equal(
        await progress.getByRole("progressbar").getAttribute("aria-valuenow"),
        "73"
      )
      assert.ok(
        await progress.evaluate(
          (n) =>
            getComputedStyle(n.querySelector("[data-slot=slider-range]"))
              .backgroundColor ===
            getComputedStyle(n.querySelector("svg")).color
        )
      )
      const pick = card("color-picker").getByRole("button").first()
      const originalColor = await pick.innerText()
      await hit(pick)
      const popup = page.getByRole("dialog", { name: "색상 선택" })
      await popup.getByRole("textbox").fill("#99000080")
      await page.keyboard.press("Escape")
      await popup.waitFor({ state: "detached" })
      assert.equal(await pick.innerText(), originalColor)
      await hit(pick)
      await popup.getByRole("textbox").fill("#99000080")
      await hit(popup.getByRole("button", { name: "적용" }))
      await popup.waitFor({ state: "detached" })
      assert.match(await pick.innerText(), /#99000080/)
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }))
      await page.waitForFunction(
        () =>
          document.querySelectorAll("#components [data-offscreen]").length === 6
      )
      assert.equal(await bookmark.getAttribute("aria-pressed"), "false")
      if (!mobile && theme === "light") {
        for (const slug of featured) {
          await card(slug).locator(".showcase-caption").click()
          const heading = page.locator(
            docs.has(slug) ? "[data-slot=doc-title]" : "#component-heading"
          )
          await heading.waitFor()
          assert.equal((await heading.innerText()).trim(), names[slug])
          await page.goBack()
          await home.locator("h2").waitFor({ state: "attached" })
        }
      }
      await hit(home.getByRole("link", { name: "모든 컴포넌트 보기" }))
      await page.waitForURL(site + "/components")
      await page.waitForFunction(
        (expected) =>
          document.querySelectorAll(".showcase-collection [data-demo]")
            .length === expected,
        total
      )
      assert.deepEqual(
        errors,
        [],
        `home ${width}px ${theme}: ${errors.join("; ")}`
      )
      console.log(
        "PASS",
        width,
        theme,
        "lazy load, stable grid, six interactions, routes and inventory"
      )
      await page.close()
    }
  }
} finally {
  await browser.close()
}
