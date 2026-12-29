import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const base =
  (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components/blocks"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const registry = JSON.parse(
  await readFile(new URL("../../../public/r/registry.json", import.meta.url), "utf8")
)
const slugs = registry.items
  .filter(({ name }) => name.startsWith("demo-block-"))
  .map(({ name }) => name.slice(5))
assert.equal(slugs.length, 62)
const modes = [
  ["모바일", 375],
  ["태블릿", 768],
  ["데스크톱", 1024],
  ["자동 맞춤", "auto"],
]
const errors = []
async function open(width) {
  const compact = width < 600
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme: compact ? "dark" : "light",
    isMobile: compact,
    hasTouch: compact,
    reducedMotion: compact ? "reduce" : "no-preference",
    permissions: ["clipboard-read", "clipboard-write"],
  })
  page.on("pageerror", (error) => errors.push(error.message))
  page.setDefaultTimeout(15000)
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 40000 })
  await page.locator("[data-gallery-ready=true]").waitFor()
  return page
}
const card = (p, id) => p.locator('[data-showcase-item="' + id + '"]')
const caption = (p, id) => card(p, id).locator(".showcase-caption")
async function layout(page, width) {
  for (const id of slugs) {
    const current = card(page, id)
    await current.scrollIntoViewIfNeeded()
    await current
      .locator(".showcase-frame > :not([data-preview-loading])")
      .first()
      .waitFor()
    assert.ok(
      await current.evaluate((el) => {
        const block = el.querySelector(".studio-block")
        return (
          block?.dataset.blockPreview === el.dataset.showcaseItem.slice(6) &&
          getComputedStyle(block).containerType === "inline-size" &&
          el.scrollWidth <= el.clientWidth + 1 &&
          block.scrollWidth <= block.clientWidth + 1
        )
      }),
      id + " missing surface or overflow " + width
    )
  }
  const boxes = await Promise.all(
    slugs.map((id) => card(page, id).boundingBox())
  )
  if (width > 1000) {
    const byId = Object.fromEntries(slugs.map((id, i) => [id, boxes[i]]))
    assert.ok(byId["block-analytics"].width > byId["block-sign-in"].width * 2)
    assert.equal(byId["block-analytics"].width, byId["block-members"].width)
    assert.equal(byId["block-sign-in"].y, byId["block-sign-up"].y)
    assert.equal(byId["block-composer"].y, byId["block-execution"].y)
    const groups = page.locator(".block-collection > section")
    assert.equal(await groups.count(), 13)
    for (const group of await groups.all()) {
      const entries = group.locator("[data-showcase-item]")
      assert.equal(
        await group.getAttribute("aria-labelledby"),
        await group.locator("h2.block-collection-heading").getAttribute("id")
      )
      assert.doesNotMatch(await group.getAttribute("aria-labelledby"), /\s/)
      const label = await group
        .locator("h2.block-collection-heading")
        .innerText()
      assert.equal(
        await group.locator("h2.block-collection-heading > span").textContent(),
        (await entries.count()) + "개",
        label
      )
      const rows = await entries.evaluateAll((nodes) =>
        nodes.map((node) => {
          const r = node.getBoundingClientRect()
          return { y: r.top, width: r.width }
        })
      )
      for (const row of rows)
        assert.equal(
          rows.filter((r) => r.y === row.y).length,
          row.width === byId["block-analytics"].width ? 1 : 2,
          label
        )
    }
  } else if (width < 600)
    assert.equal(new Set(boxes.map((box) => box.width)).size, 1)
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1
    )
  )
}
async function filters(page) {
  const search = page.getByRole("searchbox", { name: "블록 검색" })
  const items = page.locator("[data-showcase-item]")
  const category = (name) =>
    page
      .getByRole("tablist", { name: "블록 분류" })
      .getByRole("tab", { name, exact: true })
  for (const [group, [key, total]] of Object.entries({
    인증: ["auth", 5],
    시작하기: ["onboarding", 4],
    프로필: ["profile", 4],
    설정: ["settings", 5],
    탐색: ["navigation", 5],
    입력: ["input", 5],
    "데이터 관리": ["data-management", 5],
    분석: ["analytics", 5],
    업무: ["work", 5],
    소통: ["communication", 4],
    결제: ["billing", 4],
    피드백: ["feedback", 4],
  })) {
    await category(group).click()
    await page.waitForURL((url) => url.searchParams.get("group") === key)
    assert.equal(await items.count(), total, group)
    assert.equal(
      await category(group).getAttribute("aria-description"),
      total + "개"
    )
    assert.equal(await category(group).getAttribute("aria-selected"), "true")
  }
  await category("AI").click()
  await page.waitForURL((url) => url.searchParams.get("group") === "ai")
  assert.equal(await items.count(), 7)
  await search.fill("approval")
  await page.waitForURL((url) => url.searchParams.get("q") === "approval")
  assert.equal(await items.count(), 1)
  assert.equal(await category("AI").getAttribute("aria-description"), "1개")
  assert.equal(await category("인증").getAttribute("aria-description"), "0개")
  const last = caption(page, "block-execution")
  await last.press("Enter")
  await page.locator(".block-studio").waitFor()
  await page.getByRole("button", { name: "목록으로", exact: true }).click()
  await last.and(page.locator(":focus")).waitFor()
  assert.equal(await search.inputValue(), "approval")
  await search.fill("없는 블록")
  await page.getByRole("button", { name: "전체 보기", exact: true }).click()
  await page.waitForURL(base)
  assert.equal(await items.count(), slugs.length)

  // Reopening the same static route must not resurrect the cached AI search.
  assert.equal(await last.getAttribute("href"), "/components/blocks/execution")
  await last.press("Enter")
  await page.locator(".block-studio").waitFor()
  await page.waitForURL(base + "/execution")
  await page.getByRole("button", { name: "목록으로", exact: true }).click()
  await last.and(page.locator(":focus")).waitFor()
  assert.equal(page.url(), base)
  assert.equal(await search.inputValue(), "")
  assert.equal(await items.count(), slugs.length)
}
async function detail(page, id, compact) {
  await caption(page, id).click()
  const stage = page.locator(".block-studio")
  const canvas = stage.locator(".block-canvas")
  await canvas
    .locator(".showcase-detail > :not([data-preview-loading])")
    .first()
    .waitFor()
  const email = canvas.locator('input[type="email"]')
  const address = "studio@example.com"
  if (id === "block-sign-in") await email.fill(address)
  for (const [label, size] of modes) {
    await stage
      .locator(".block-tools")
      .getByLabel(label, { exact: true })
      .click()
    await stage.locator('[data-width="' + size + '"]').waitFor()
    if (size !== "auto") {
      await page.waitForFunction(
        (width) =>
          document.querySelector(".block-canvas")?.clientWidth === width,
        size
      )
    }
    const [actual, overflow, outer] = await canvas.evaluate((el) => [
      el.clientWidth,
      el.scrollWidth - el.clientWidth,
      document.documentElement.scrollWidth - innerWidth,
    ])
    if (size !== "auto") assert.equal(actual, size)
    assert.ok(
      overflow <= 1 && outer <= 1,
      [id, size, overflow, outer].join(":")
    )
  }
  await stage.getByLabel("크게 보기", { exact: true }).click()
  await stage.locator('[aria-label="확대 닫기"]').waitFor()
  assert.deepEqual(await stage.boundingBox(), {
    x: 0,
    y: 0,
    ...page.viewportSize(),
  })
  assert.ok(
    await stage.evaluate(
      (el) =>
        el.contains(document.elementFromPoint(20, 20)) &&
        document.body.style.overflow === "hidden"
    )
  )
  if (id === "block-analytics") {
    const period = canvas.getByRole("combobox", { name: "분석 기간" })
    await period.click()
    await page.getByRole("option", { name: "최근 28일" }).waitFor()
    await page.keyboard.press("Escape")
    await period.and(page.locator(":focus")).waitFor()
    assert.equal(await stage.getAttribute("data-expanded"), "true")
  }
  if (compact) await stage.getByLabel("확대 닫기").tap()
  else await page.keyboard.press("Escape")
  await stage
    .getByLabel("크게 보기", { exact: true })
    .and(page.locator(":focus"))
    .waitFor()
  assert.ok(
    await page.evaluate(() => document.body.style.overflow !== "hidden")
  )
  if (id === "block-sign-in") {
    assert.equal(await email.inputValue(), address)
    await page.getByRole("button", { name: "예제 초기화" }).click()
    assert.equal(await email.inputValue(), "")
  }
  const links = page
    .getByRole("navigation", { name: "사용한 컴포넌트" })
    .getByRole("link")
  await links.first().waitFor()
  if (id === "block-edit-profile")
    await links.getByText("TextArea", { exact: true }).waitFor()
  if (id === "block-appearance")
    await links.getByText("Segment", { exact: true }).waitFor()
  if (id === "block-checklist") {
    for (const name of ["ProgressBar", "Disclosure"])
      await links.getByText(name, { exact: true }).waitFor()
  }
  if (id === "block-breadcrumbs")
    await links.getByText("Breadcrumbs", { exact: true }).waitFor()
  if (id === "block-contacts")
    await links.getByText("Dropdown", { exact: true }).waitFor()
  for (const url of await links.evaluateAll((nodes) =>
    nodes.map((n) => n.getAttribute("href"))
  ))
    assert.match(url, /^\/components\/view\/[a-z-]+$/)
  if (!compact) {
    await page
      .getByRole("button", { name: "코드 복사", exact: true })
      .and(page.locator(".showcase-doc-action"))
      .click()
    const code = await page.evaluate(() => navigator.clipboard.readText())
    const entry = JSON.parse(
      await readFile(
        new URL("../../../public/r/demo-" + id + ".json", import.meta.url),
        "utf8"
      )
    )
    assert.equal(
      code.replaceAll("\r\n", "\n").trim(),
      entry.files[0].content.replaceAll("\r\n", "\n").trim(),
      id + " copied source"
    )
    await page.getByRole("button", { name: "설치 명령 복사" }).click()
    assert.ok(
      (await page.evaluate(() => navigator.clipboard.readText())).includes(
        "/r/demo-" + id + ".json"
      )
    )
  }
  await page.getByRole("button", { name: "목록으로", exact: true }).click()
  await caption(page, id).and(page.locator(":focus")).waitFor()
  await card(page, id)
    .locator(".showcase-frame > :not([data-preview-loading])")
    .first()
    .waitFor()
  assert.equal(
    await caption(page, id).evaluate((el) => document.activeElement === el),
    true,
    id + " should keep focus"
  )
}
try {
  for (const width of [1440, 320, 390, 768]) {
    const page = await open(width)
    await layout(page, width)
    assert.equal(
      await page.locator("[data-showcase-item] :focus").count(),
      0,
      "Loading an offscreen card must not steal focus"
    )
    if (width === 1440) await filters(page)
    if (width === 1440 || width === 320)
      for (const id of slugs) await detail(page, id, width === 320)
    assert.deepEqual(errors, [])
    console.log(
      "PASS",
      width,
      "block gallery",
      width === 1440 || width === 320 ? "and all resizable details" : ""
    )
    await page.close()
  }
} finally {
  await browser.close()
}
