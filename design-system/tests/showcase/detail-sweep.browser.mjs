// Run against the existing local dev server; optional arguments select slugs.
// DETAIL_WIDTH overrides the default 320px; DETAIL_CAPTURE=1 captures every stage.
import assert from "node:assert/strict"
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const out = process.env.SML_REVIEW_DIR ?? ".omx/detail-sweep"
const width = Number(process.env.DETAIL_WIDTH ?? 320)
const mobile = width < 600
const theme = mobile ? "dark" : "light"
const wanted = process.argv.slice(2)
const capture = process.env.DETAIL_CAPTURE === "1"
await mkdir(out, { recursive: true })

const browser = await launchBrowser()

const results = []
const runtime = []
try {
  const page = await browser.newPage({
    viewport: { width, height: 920 },
    colorScheme: theme,
    reducedMotion: mobile ? "reduce" : "no-preference",
    hasTouch: mobile,
    isMobile: mobile,
  })
  page.setDefaultTimeout(10000)
  page.on("pageerror", (error) => runtime.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") runtime.push(message.text())
  })
  await page.addInitScript((theme) => (localStorage.theme = theme), theme)
  const open = (url) =>
    page.goto(site + url, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    })
  assert.equal((await open("/components")).status(), 200)
  const items = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) =>
      scripts
        .map((script) => JSON.parse(script.textContent))
        .find((data) => data["@type"] === "CollectionPage")
        .mainEntity.itemListElement.map((entry) => entry.url)
    )
  assert.equal(items.length, 69)
  assert.equal(new Set(items).size, items.length)
  const inventory = items.map((href) => {
    const { pathname, search } = new URL(href)
    return {
      slug: pathname.split("/").pop(),
      url: pathname + search,
      legacy: !pathname.startsWith("/components/view/"),
    }
  })
  assert.equal(inventory.filter(({ legacy }) => legacy).length, 1)
  // The public collection excludes variants. Keep testing the original
  // detail routes and install commands, including explicitly requested slugs.
  const catalog = JSON.parse(
    await readFile(
      new URL(
        "../../../src/features/system/data/catalog.json",
        import.meta.url
      ),
      "utf8"
    )
  )
  const published = new Set(inventory.map(({ slug }) => slug))
  for (const { slug } of catalog) {
    if (!published.has(slug)) {
      inventory.push({ slug, url: "/components/view/" + slug, legacy: false })
    }
  }
  const documents = await readdir(
    new URL("../../../src/features/doc/content/components/", import.meta.url)
  )
  for (const file of documents.filter((file) => file.endsWith(".mdx"))) {
    const slug = file.slice(0, -4)
    if (!published.has(slug))
      inventory.push({ slug, url: "/components/" + slug, legacy: true })
  }
  assert.equal(inventory.length, 169)
  assert.equal(new Set(inventory.map((item) => item.slug)).size, 169)
  assert.equal(inventory.filter(({ legacy }) => legacy).length, 12)
  assert.ok(
    wanted.every((slug) => inventory.some((entry) => entry.slug === slug))
  )
  for (const { slug, url, legacy } of inventory) {
    if (wanted.length && !wanted.includes(slug)) continue
    runtime.length = 0
    const issues = []
    const notes = []
    try {
      assert.equal((await open(url)).status(), 200)
      const stage = page.getByRole("region", { name: "미리보기", exact: true })
      const preview = stage.locator(".showcase-detail")
      await preview
        .locator("> :not([data-preview-loading])")
        .first()
        .waitFor({ state: "attached" })
      await preview.scrollIntoViewIfNeeded()
      // The canvas starts at its intrinsic width and paints after fitting the preview.
      if (slug === "dot-grid-spotlight") {
        await preview.locator('canvas[data-ready="true"]').waitFor()
      }
      await page.evaluate(() => document.fonts.ready)
      const doc = page.locator(".showcase-doc").first()
      const resources = legacy ? doc : doc.locator(".showcase-doc-resources")
      const copy = resources.getByRole("button", {
        name: "코드 복사",
        exact: true,
      })
      await copy.waitFor()
      await resources
        .locator(legacy ? "pre" : 'pre[aria-label="사용 예제 코드"]')
        .filter({ hasText: /\bimport\b|\bexport\b/ })
        .first()
        .waitFor({ state: "attached" })
      if (!(await copy.isEnabled())) issues.push("Code copy disabled")
      const registryName = "demo-" + slug
      const registryPath = "/r/" + registryName + ".json"
      const command = (
        await resources
          .locator("code.showcase-doc-snippet")
          .first()
          .textContent()
      )
        .trim()
        .split(" ")
        .at(-1)
      assert.equal(new URL(command).pathname, registryPath)
      if (legacy) {
        const basic = doc
          .locator("details")
          .filter({ hasText: "기본 컴포넌트만 설치하기" })
        await basic.locator("summary").click()
        const url = (
          await basic.locator("code.showcase-doc-snippet").textContent()
        )
          .trim()
          .split(" ")
          .at(-1)
        assert.equal(new URL(url).pathname, "/r/" + slug + ".json")
      }
      // Local dev HMR can reset a reused connection; do not retry HTTP failures.
      const item = await page.request.get(site + registryPath, {
        maxRetries: 1,
      })
      assert.equal(item.status(), 200, "Install command must resolve locally")
      const json = await item.json()
      await item.dispose()
      assert.equal(json.name, registryName)
      assert.ok(json.files?.some((file) => file.path && file.content?.trim()))
      if (capture)
        await stage.screenshot({
          path: out + "/" + width + "-" + slug + "-stage.png",
        })
      const overflow = await stage.evaluate((element) => ({
        page: document.documentElement.scrollWidth - window.innerWidth,
        stage: element.scrollWidth - element.clientWidth,
        preview:
          element.querySelector(".showcase-detail").scrollWidth -
          element.querySelector(".showcase-detail").clientWidth,
      }))
      for (const [where, amount] of Object.entries(overflow)) {
        if (amount > 1) issues.push(where + " overflows by " + amount + "px")
      }
      const aria = await preview.ariaSnapshot()
      const unnamed = aria
        .split("\n")
        .filter((line) =>
          /^\s*- (?:button|checkbox|combobox|link|radio|slider|spinbutton|switch|textbox)(?: \[[^\]]*\])*\s*:?\s*$/.test(
            line
          )
        )
        .map((line) => line.trim())
      if (unnamed.length)
        notes.push("Review possible unnamed controls: " + unnamed.join(", "))
      const linkTargets = await preview
        .locator("a[href]")
        .evaluateAll((anchors) =>
          anchors
            .filter((anchor) => anchor.getAttribute("aria-disabled") !== "true")
            .map((anchor) => anchor.getAttribute("href"))
            .filter((href) => href && !href.startsWith("#"))
        )
      if (linkTargets.length)
        notes.push("Preview navigable links: " + linkTargets.join(", "))
    } catch (error) {
      if (String(error).includes("net::ERR_CONNECTION_REFUSED")) {
        throw new Error(
          "Dev server unavailable after " + results.length + " details",
          { cause: error }
        )
      }
      issues.push(error.message)
    }
    issues.push(...new Set(runtime))
    results.push({ slug, legacy, issues, notes })
    if (issues.length) {
      const annotation = issues.join("; ").replaceAll("\n", " ").slice(0, 360)
      console.log("FAIL", slug, annotation)
      await page
        .screenshot({ path: out + "/" + width + "-" + slug + ".png" })
        .catch(() => {})
    } else if (notes.length) console.log("REVIEW", slug, notes.join("; "))
    if (results.length % 20 === 0)
      console.log("Checked", results.length, "details")
  }
} finally {
  await browser.close()
  await writeFile(
    out +
      "/results-" +
      width +
      (wanted.length ? "-" + wanted.join("-") : "") +
      ".json",
    JSON.stringify(results, null, 2) + "\n"
  )
}
const failed = results.filter(({ issues }) => issues.length)
console.log(
  width,
  theme,
  "details:",
  results.length,
  "passed:",
  results.length - failed.length,
  "failed:",
  failed.length,
  "manual-review notes:",
  results.filter(({ notes }) => notes.length).length
)
assert.equal(
  failed.length,
  0,
  "Detail failures: " + failed.map(({ slug }) => slug).join(", ")
)
