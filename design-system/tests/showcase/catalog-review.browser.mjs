import assert from "node:assert/strict"
import fs from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"

const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const out = ".omx/component-review"
await fs.mkdir(out, { recursive: true })
const browser = await launchBrowser()
try {
  for (const width of [1440, 320, 768, 390]) {
    const dark = width < 600
    const page = await browser.newPage({
      viewport: { width, height: 950 },
      colorScheme: dark ? "dark" : "light",
      deviceScaleFactor: width === 1440 ? 0.6 : 1,
      hasTouch: dark,
      isMobile: dark,
      reducedMotion: width === 390 ? "reduce" : "no-preference",
    })
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    await page.goto(base, { waitUntil: "domcontentloaded", timeout: 90000 })
    await page
      .locator('[data-ui-demo="button"] button')
      .first()
      .waitFor({ timeout: 60000 })
    await page.evaluate(() => document.fonts.ready)
    const cards = page.locator(".showcase-collection [data-demo]")
    const count = await cards.count()
    assert.equal(count, 69)
    const pending = page.locator(".showcase-collection [data-preview-loading]")
    const deferred = await cards
      .filter({ has: page.locator("[data-preview-loading]") })
      .count()
    console.log("scrolling", width, deferred)
    await cards.evaluateAll(
      async (nodes, stride) => {
        for (let i = 0; i < nodes.length; i += stride) {
          nodes[i].scrollIntoView({ block: "center", behavior: "instant" })
          await new Promise((r) => setTimeout(r, 90))
        }
      },
      width === 1440 ? 3 : width === 768 ? 2 : 1
    )
    const skipped = await pending.evaluateAll((nodes) =>
      nodes.map((el) => el.closest("[data-demo]")?.dataset.demo).filter(Boolean)
    )
    console.log("pending after first pass", skipped.length)
    for (const slug of skipped) {
      await page
        .locator('[data-demo="' + slug + '"]')
        .first()
        .evaluate((n) =>
          n.scrollIntoView({ block: "center", behavior: "instant" })
        )
      await page.waitForTimeout(60)
    }
    await page.waitForFunction(
      () =>
        !document.querySelector(".showcase-collection [data-preview-loading]"),
      undefined,
      { timeout: 60000 }
    )
    await page.waitForTimeout(380)
    const audit = await cards.evaluateAll((nodes) =>
      nodes.map((n) => {
        const rect = (el) => el.getBoundingClientRect()
        const slug = n.dataset.demo
        const frame = n.querySelector(".showcase-frame") ?? n.firstElementChild
        const controls = frame.querySelector(
          ":scope > [data-slot=demo-controls]"
        )
        const main = [...frame.children].filter(
          (el) =>
            el !== controls &&
            rect(el).height > 1 &&
            !el.matches("style,script,[hidden],.sr-only")
        )
        const caption = n.querySelector(".showcase-caption")
        const surface = getComputedStyle(frame)
        // The spotlight canvas is an intentional full-bleed interactive background.
        const overlap =
          controls && slug !== "dot-grid-spotlight"
            ? main
                .filter(
                  (el) =>
                    rect(el).bottom > rect(controls).top + 1 &&
                    rect(el).top < rect(controls).bottom
                )
                .map((el) => [
                  el.tagName,
                  Math.round(rect(el).bottom - rect(controls).top),
                ])
            : []
        const protrude = main
          .filter(
            (el) =>
              rect(el).left < rect(frame).left - 1 ||
              rect(el).right > rect(frame).right + 1
          )
          .map((el) => [el.tagName, rect(el).width])
        const badControls = [
          ...frame.querySelectorAll(
            "button,input:not([type=hidden]),[role=switch],[role=checkbox]"
          ),
        ]
          .filter(
            (el) =>
              rect(el).width > 4 &&
              !el.matches(
                "[aria-hidden=true],[aria-label],[aria-labelledby],[title]"
              ) &&
              !el.innerText?.trim() &&
              !el.closest("label,[aria-hidden=true]") &&
              !el.labels?.length &&
              !el.querySelector("img[alt],title,.sr-only")
          )
          .map((el) => el.outerHTML.slice(0, 105))
        return {
          slug,
          overlap,
          protrude,
          badControls,
          overflow: Math.max(
            frame.scrollWidth - frame.clientWidth,
            n.scrollWidth - n.clientWidth
          ),
          row: !!controls && rect(controls).height > 40,
          missing: !caption,
          opening: !!n.closest("[data-opening]"),
          top: rect(n).top,
          captionTop: caption && rect(caption).top,
          background: surface.backgroundColor,
          framed: surface.boxShadow !== "none" || surface.borderWidth !== "0px",
          width: rect(frame).width,
          height: rect(frame).height,
        }
      })
    )
    const duplicates = await page.evaluate(() => {
      const seen = new Set()
      return [...document.querySelectorAll("[data-demo] [id]")].flatMap(
        (node) => {
          if (!node.id) return []
          if (seen.has(node.id))
            return [[node.id, node.closest("[data-demo]").dataset.demo]]
          seen.add(node.id)
          return []
        }
      )
    })
    const report = { width, deferred, errors, duplicates, audit }
    await fs.writeFile(
      out + "/" + width + ".json",
      JSON.stringify(report, null, 2)
    )
    console.log(
      width,
      "deferred",
      deferred,
      "errors",
      errors.length,
      "duplicate ids",
      duplicates.length,
      "overflows",
      audit
        .filter((a) => a.overflow > 1 || a.protrude.length)
        .map((a) => a.slug),
      "overlaps",
      audit.filter((a) => a.overlap.length).map((a) => a.slug),
      "unlabelled candidates",
      audit.filter((a) => a.badControls.length).map((a) => a.slug)
    )
    if (width === 1440 && process.env.CAPTURE_CARDS) {
      await page.addStyleTag({
        content:
          "[data-gallery-ready] .sm\\:sticky {position:static!important} header.sticky,header.fixed,body>header,[data-slot=site-header]{visibility:hidden}",
      })
      const box = await page.locator(".showcase-collection").boundingBox()
      const y0 = box.y + (await page.evaluate(() => scrollY))
      for (let y = 0; y < box.height; y += 3200) {
        await page.evaluate(
          (offset) => window.scrollTo({ top: offset, behavior: "instant" }),
          y0 + y
        )
        await page.waitForTimeout(350)
        await page.screenshot({
          path: out + "/sheet-" + y / 3200 + ".png",
          clip: {
            x: box.x,
            y: y0 + y,
            width: box.width,
            height: Math.min(3200, box.height - y),
          },
          fullPage: true,
          timeout: 30000,
        })
      }
    }
    await page.close()
    assert.deepEqual(errors, [])
    assert.deepEqual(duplicates, [])
    const opening = audit.filter((card) => card.opening)
    assert.deepEqual(
      opening.map((card) => card.slug),
      ["time-field", "switch", "bottom-tab"]
    )
    const regular = audit.filter((card) => !card.opening)
    assert.equal(new Set(regular.map((card) => card.background)).size, 1)
    assert.ok(regular.every((card) => card.background === "rgba(0, 0, 0, 0)"))
    if (width === 1440) assert.ok(opening[0].height > opening[1].height)
    // Share tracks within a row, not a fixed height across the entire gallery.
    const rows = new Map()
    for (const card of regular) {
      const first = rows.get(card.top)
      if (!first) {
        rows.set(card.top, card)
        continue
      }
      const pair = width + "px: " + first.slug + " / " + card.slug
      assert.equal(card.height, first.height, pair + " preview height")
      assert.equal(
        card.captionTop,
        first.captionTop,
        pair + " caption alignment"
      )
    }
    const badCards = audit.filter(
      (a) =>
        a.missing ||
        a.framed ||
        a.protrude.length ||
        a.overlap.length ||
        a.overflow > 1
    )
    assert.deepEqual(
      badCards,
      [],
      width + "px: " + badCards.map((a) => a.slug).join(", ")
    )
    assert.ok(deferred > count / 2, "Gallery should defer offscreen examples")
  }
} finally {
  await browser.close()
}
