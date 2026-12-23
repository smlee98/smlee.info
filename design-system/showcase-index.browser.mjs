import assert from "node:assert/strict"
import fs from "node:fs"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
// The reference list is a snapshot of the original brief, not the live catalog.
const reference = fs.readFileSync(
  new URL("./REFERENCE.md", import.meta.url),
  "utf8"
)
const expected = new Map()
const originals = new Map()
for (const [, category, ids] of reference.matchAll(
  /^\|\s+([^|]+?)\s+\|\s+([A-Z][a-zA-Z0-9, ]*)\s+\|$/gm
)) {
  if (ids.trim() === "ID") continue
  for (const sourceId of ids.trim().split(", ")) {
    const slug = sourceId
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .toLowerCase()
    assert.ok(category && !expected.has(slug), sourceId)
    expected.set(slug, category.trim())
    originals.set(slug, { sourceId })
  }
}
assert.equal(originals.size, 148)

// Snapshot of components already in the gallery before the HeroUI inventory.
// Do not derive these or the original IDs from the implementation under test.
const extras = {
  "text-flip": "타이포그래피",
  "icon-swap": "미디어",
  "dot-grid-spotlight": "유틸리티",
  "number-roll": "피드백",
  "thinking-indicator": "AI",
  "bookmark-button": "버튼",
  "copy-button": "버튼",
  "progress-ring": "피드백",
  "middle-truncation": "타이포그래피",
  "chevrons-up-down-icon": "미디어",
  haptic: "피드백",
  "github-contributions": "차트",
}
for (const [slug, group] of Object.entries(extras)) {
  assert.ok(!expected.has(slug), slug)
  expected.set(slug, group)
}
const groups = Map.groupBy(expected.keys(), (slug) => expected.get(slug))
assert.equal(groups.size, 18)

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const errors = []
const newPage = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 940 } })
  p.setDefaultTimeout(16000)
  p.on("pageerror", (error) => errors.push(error.message))
  return p
}
async function open(page, params = {}) {
  const url = new URL("/components", site)
  for (const [key, value] of Object.entries(params))
    url.searchParams.set(key, value)
  const response = await page.goto(url.href, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  })
  assert.equal(response.status(), 200, url.href)
}
const actual = (page) =>
  page
    .locator("[data-demo]")
    .evaluateAll((items) => items.map((item) => item.dataset.demo))
async function assertCards(page, slugs, label) {
  const sorted = [...slugs].sort()
  await page.waitForFunction(
    (count) => document.querySelectorAll("[data-demo]").length === count,
    sorted.length
  )
  assert.deepEqual((await actual(page)).sort(), sorted, label)
}
const summary = {
  appendix: originals.size,
  extras: Object.keys(extras).length,
  all: expected.size,
  filters: {},
  search: {},
  details: { system: 0, legacy: 0 },
}
try {
  const page = await newPage()
  await open(page)
  await assertCards(page, expected.keys(), "all cards")
  assert.deepEqual((await actual(page)).slice(0, 6), [
    "button",
    "switch",
    "tabs",
    "number-stepper",
    "input",
    "toast",
  ])
  const entries = await page
    .locator("[data-demo]")
    .evaluateAll((nodes) =>
      nodes.map((node) => [
        node.dataset.demo,
        node.querySelector(".showcase-caption > span")?.textContent,
        node.querySelector("[data-show-code]")?.getAttribute("aria-label") ??
          node.querySelector("a[href^='/components/']")?.getAttribute("href"),
      ])
    )
  const titles = new Map()
  for (const [slug, title, caption] of entries) {
    assert.ok(title?.trim(), slug)
    titles.set(slug, title)
    assert.equal(
      caption,
      originals.get(slug)?.sourceId ?? "/components/" + slug
    )
    if (!originals.has(slug)) summary.details.legacy++
  }
  const filter = page.getByRole("combobox", { name: "컴포넌트 분류" })
  for (const [group, slugs] of groups) {
    await filter.click()
    await page.getByRole("option", { name: group, exact: true }).click()
    await assertCards(page, slugs, group)
    assert.deepEqual(
      await page
        .locator("[data-component-group]")
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute("data-component-group"))
        ),
      [group]
    )
    summary.filters[group] = {
      system: slugs.filter((slug) => originals.has(slug)).length,
      legacy: slugs.filter((slug) => !originals.has(slug)).length,
      total: slugs.length,
    }
  }
  await filter.click()
  await page.getByRole("option", { name: "모든 분류", exact: true }).click()
  await assertCards(page, expected.keys(), "restored")
  const search = page.getByRole("searchbox", { name: "컴포넌트 검색" })
  for (const [query, slug] of [
    ["고객에게없는검색어", null],
    ["DATE RANGE PICKER", "date-range-picker"],
    ["즐겨찾기", "bookmark-button"],
    ["할 일 체크".normalize("NFD"), "checkbox"],
    ["파형 탐색", "waveform"],
  ]) {
    await search.fill(query)
    if (!slug) {
      await page
        .getByText("조건에 맞는 컴포넌트가 없어요.", { exact: false })
        .first()
        .waitFor()
      await assertCards(page, [], query)
    } else await page.locator('[data-demo="' + slug + '"]').waitFor()
    summary.search[query.normalize("NFC")] = (await actual(page)).length
  }
  await search.clear()
  await assertCards(page, expected.keys(), "search cleared")
  await page.locator('[data-demo="button"] [data-show-code]').click()
  await page.waitForURL((url) => url.searchParams.get("component") === "button")
  await page.getByRole("button", { name: "목록으로" }).click()
  await assertCards(page, expected.keys(), "detail back")
  await page.close()

  // Real detail pages, including the dynamic example and the registry source
  // loaded by the detail panel. Keep workers bounded to avoid dev-server load.
  const pending = [...originals.entries()]
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      const p = await newPage()
      try {
        while (pending.length) {
          const [slug, { sourceId }] = pending.shift()
          await open(p, { component: slug })
          const heading = p.locator("#component-heading")
          await heading.waitFor()
          const text = await heading.innerText()
          assert.ok(
            text.includes(sourceId) && text.includes(titles.get(slug)),
            slug + ": " + text
          )
          const frame = p.locator(
            '[data-ui-demo="' + slug + '"][data-detail="true"]'
          )
          await frame.waitFor()
          await p.waitForFunction((id) => {
            const example = document.querySelector(
              '[data-ui-demo="' + id + '"]'
            )
            return (
              example?.children.length &&
              !example.querySelector("[data-preview-loading]") &&
              !example.firstElementChild?.textContent.startsWith("불러오는 중")
            )
          }, slug)
          await p
            .locator("article pre")
            .filter({ hasText: "export default function Example" })
            .waitFor()
          summary.details.system++
        }
      } finally {
        await p.close()
      }
    })
  )
  assert.equal(summary.details.system, originals.size)
  assert.deepEqual(errors, [])
  console.log(JSON.stringify(summary, null, 2))
} finally {
  await browser.close()
}
