// Diagnostics only: report local dev-server timings, not production Web Vitals.
import assert from "node:assert/strict"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
try {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 880 },
    reducedMotion: "reduce",
  })
  const cdp = await page.context().newCDPSession(page)
  const errors = []
  page.on("pageerror", (err) => errors.push(err.message))
  await page.addInitScript(() => {
    window.measured = { layoutShift: 0, lcp: 0, longestEvent: 0 }
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) window.measured.layoutShift += e.value
    }).observe({ type: "layout-shift", buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.measured.lcp = e.startTime
    }).observe({ type: "largest-contentful-paint", buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (e.interactionId)
          window.measured.longestEvent = Math.max(
            e.duration,
            window.measured.longestEvent
          )
    }).observe({ type: "event", durationThreshold: 16, buffered: true })
  })
  await page.goto(base, { waitUntil: "domcontentloaded" })
  const caption = page.locator('[data-demo="button"] .showcase-caption')
  await caption.waitFor()
  await page
    .locator('[data-demo="button"] .showcase-frame button')
    .first()
    .waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(800)
  const initial = await page.evaluate(() => ({
    ...window.measured,
    deferred: document.querySelectorAll(
      "[data-demo]:has([data-preview-loading])"
    ).length,
    scripts: performance
      .getEntriesByType("resource")
      .filter((r) => r.initiatorType === "script").length,
  }))
  console.log("Local initial", initial)
  assert.ok(initial.deferred > 100)
  async function tree() {
    const { nodes } = await cdp.send("Accessibility.getFullAXTree")
    return nodes
      .filter((n) => !n.ignored)
      .map((n) => [n.role?.value, n.name?.value])
  }
  const list = await tree()
  for (const [role, name] of [
    ["tablist", "전시 유형"],
    ["tablist", "컴포넌트 분류"],
    ["searchbox", "컴포넌트 검색"],
    ["button", "보관함"],
  ]) {
    assert.ok(
      list.some(([r, n]) => r === role && n === name),
      role + ":" + name
    )
  }
  const snapshots = []
  for (let round = 0; round < 9; round++) {
    await caption.click()
    await page.locator("#component-heading").waitFor()
    const code = page.locator("pre[data-example]")
    await page.getByRole("tab", { name: "button.tsx", exact: true }).waitFor()
    await code.scrollIntoViewIfNeeded()
    await code.locator(".source-line > span").first().waitFor()
    if (!round) {
      const detail = await tree()
      for (const name of [
        "예제 초기화",
        "즐겨찾기",
        "링크 복사",
        "자동 줄바꿈",
        "코드 복사",
      ])
        assert.ok(
          detail.some(([role, n]) => role === "button" && n === name),
          name
        )
    }
    await page.locator(".showcase-doc-back").click()
    await caption.and(page.locator(":focus")).waitFor()
    if (round % 2 === 0) {
      await page.waitForTimeout(1300)
      await cdp.send("HeapProfiler.collectGarbage")
      const { nodes, jsEventListeners } = await cdp.send(
        "Memory.getDOMCounters"
      )
      const { usedSize } = await cdp.send("Runtime.getHeapUsage")
      snapshots.push({
        visits: round + 1,
        nodes,
        jsEventListeners,
        heapMiB: Math.round(usedSize / 1048576),
      })
    }
  }
  console.table(snapshots)
  console.log("Local interactions", await page.evaluate(() => window.measured))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
