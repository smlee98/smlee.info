import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const browser = await launchBrowser()

const sections = [
  ["컴포넌트", "", 69],
  ["블록", "/blocks", 39],
]
const blocks = [
  "block-sign-in",
  "block-sign-up",
  "block-verify-code",
  "block-reauth",
  "block-create-workspace",
  "block-interests",
  "block-checklist",
  "block-edit-profile",
  "block-contacts",
  "block-notifications",
  "block-appearance",
  "block-devices",
  "block-integrations",
  "block-delete-workspace",
  "block-members",
  "block-sharing",
  "block-booking",
  "block-schedule",
  "block-address",
  "block-application",
  "block-file-submit",
  "block-import-data",
  "block-conditions",
  "block-goal",
  "block-acquisition",
  "block-funnel",
  "block-comments",
  "block-inbox",
  "block-composer",
  "block-execution",
  "block-cited-answer",
  "block-answer-comparison",
  "block-draft-review",
  "block-plans",
  "block-payment-methods",
  "block-invoices",
  "block-usage-limit",
  "block-service-status",
  "block-feedback",
]
const templates = ["scenario-dashboard", "kanban", "scenario-assistant"]
const errors = []
const ready = '[data-gallery-ready="true"]'

async function checkPinnedTabs(page, total) {
  await page.locator("[data-showcase-nav]").waitFor()
  const categories = page.locator(".showcase-categories")
  const counts = await categories
    .getByRole("tab")
    .evaluateAll((tabs) =>
      tabs.map((el) =>
        Number(el.querySelector("span[aria-hidden]").textContent)
      )
    )
  assert.equal(counts[0], total)
  assert.equal(
    counts.slice(1).reduce((sum, n) => sum + n, 0),
    total
  )
  for (const y of [420, 850]) {
    await page.waitForFunction((top) => {
      // Lazy previews and font swaps may re-anchor the page during hydration.
      window.scrollTo({ top, behavior: "instant" })
      const nav = document
        .querySelector("[data-showcase-nav]")
        .getBoundingClientRect()
      const rail = document
        .querySelector(".showcase-categories")
        .getBoundingClientRect()
      return (
        window.scrollY === top &&
        nav.y === 56 &&
        Math.abs(rail.y - nav.bottom) <= 1
      )
    }, y)
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
}

async function checkOverflow(page, label) {
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1
    ),
    label + ": horizontal page overflow"
  )
}

function gallery(page) {
  const tabs = page.getByRole("tablist", { name: "전시 유형", exact: true })
  return {
    tabs,
    tab: (name) => tabs.getByRole("tab", { name, exact: true }),
    search: (name) => page.getByRole("searchbox", { name: name + " 검색" }),
    items: page.locator("li[data-showcase-item]"),
    item: (id) => page.locator('[data-showcase-item="' + id + '"]'),
    back: page.getByRole("button", { name: "목록으로", exact: true }),
  }
}

async function detailRoundTrip(page, { section, path, id, query, term }) {
  const { tab, item, search, back } = gallery(page)
  const caption = item(id).locator(".showcase-caption")
  await search(section).fill(term)
  await page.waitForURL(
    (url) => url.pathname.endsWith(path) && url.searchParams.get("q") === term
  )
  await caption.press("Enter")
  await page.waitForURL(
    (url) =>
      url.pathname.endsWith(path + "/" + id.replace(/^block-/, "")) &&
      url.searchParams.get("q") === term
  )
  await back.waitFor()
  assert.equal(await tab(section).getAttribute("aria-selected"), "true")
  await page.goBack({ waitUntil: "domcontentloaded" })
  await caption.waitFor()
  assert.equal(await search(section).inputValue(), term)
  await page.goForward({ waitUntil: "domcontentloaded" })
  await back.waitFor()
  await back.press("Enter")
  await page.waitForURL(
    (url) =>
      url.pathname.endsWith(path) &&
      !url.searchParams.get(query) &&
      url.searchParams.get("q") === term
  )
  await caption.and(page.locator(":focus")).waitFor()
  assert.equal(await search(section).inputValue(), term)
}

try {
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
  })
  desktop.setDefaultTimeout(12000)
  desktop.on("pageerror", (error) => errors.push(error.message))
  const { tabs, tab, search, items, item } = gallery(desktop)
  assert.equal((await desktop.goto(base)).status(), 200)
  await desktop.locator(ready).waitFor()
  assert.equal(await tabs.getByRole("tab").count(), sections.length)
  await checkPinnedTabs(desktop, sections[0][2])
  for (const [name, , total] of sections) {
    const trigger = tab(name)
    assert.ok(await trigger.isEnabled())
    assert.equal(await trigger.getAttribute("aria-description"), total + "개")
    assert.doesNotMatch(await trigger.innerText(), /준비 중|미리보기/)
  }
  assert.equal(
    await desktop.getByRole("combobox", { name: "화면 예제" }).count(),
    0
  )
  assert.equal(await desktop.locator("[data-demo]").count(), sections[0][2])
  assert.deepEqual(
    await desktop
      .locator(".surface-directory a")
      .evaluateAll((els) => els.map((el) => el.dataset.showcaseItem)),
    [
      "typography",
      "surface",
      "chevrons-up-down-icon",
      "text-flip",
      "flip-card",
      "scroll-header",
    ]
  )
  assert.equal(await tab("컴포넌트").getAttribute("aria-selected"), "true")

  await search("컴포넌트").fill("AppLayout")
  const suggestion = desktop.getByRole("navigation", { name: "블록에서 찾기" })
  const sidebar = suggestion.locator('a[href^="/components/view/app-layout"]')
  await sidebar.waitFor()
  assert.match(await sidebar.innerText(), /AppLayout.*접이식 사이드바/s)
  assert.equal(await desktop.locator("[data-demo]").count(), 0)
  assert.equal(
    await desktop
      .locator('.category-rail [aria-selected="true"]')
      .getAttribute("aria-description"),
    "0개"
  )
  await search("컴포넌트").clear()
  await desktop.waitForURL(base)
  await suggestion.waitFor({ state: "detached" })

  await tab("컴포넌트").press("ArrowRight")
  await tab("블록").and(desktop.locator(":focus")).waitFor()
  assert.equal(desktop.url(), base)
  await search("컴포넌트").fill("CardFlip")
  await desktop
    .locator('.surface-directory [data-showcase-item="flip-card"]')
    .waitFor()
  assert.equal(await desktop.locator(".surface-directory a").count(), 1)
  await desktop.waitForURL((url) => url.searchParams.get("q") === "CardFlip")
  assert.equal(await desktop.locator("[data-demo]").count(), 0)

  await tab("블록").press("Enter")
  await desktop.waitForURL(base + "/blocks")
  await desktop
    .locator('link[rel="canonical"][href$="/components/blocks"]')
    .waitFor({ state: "attached" })
  assert.equal(
    await desktop.locator('meta[name="robots"][content*="noindex"]').count(),
    0
  )
  await tab("블록").and(desktop.locator("[aria-selected=true]")).waitFor()
  assert.equal(await tab("템플릿").count(), 0)
  await desktop.getByRole("tablist", { name: "블록 분류" }).waitFor()
  await items.first().waitFor()
  assert.deepEqual(
    await items
      .evaluateAll((nodes) => nodes.map((el) => el.dataset.showcaseItem))
      .then((ids) => ids.sort()),
    blocks.toSorted()
  )
  await checkPinnedTabs(desktop, 39)
  assert.deepEqual(
    await desktop
      .locator(".surface-directory a")
      .evaluateAll((nodes) => nodes.map((x) => x.dataset.showcaseItem)),
    [
      "block-sidebar",
      "block-file-explorer",
      "block-records",
      "block-notes",
      "block-tasks",
      "block-analytics",
      "block-conversations",
    ]
  )
  await search("블록").fill("AppLayout")
  await desktop.waitForURL((url) => url.searchParams.get("q") === "AppLayout")
  const sidebarCaption = item("block-sidebar")
  assert.match(await sidebarCaption.innerText(), /작업실/)
  assert.match(await sidebarCaption.innerText(), /AppLayout/)
  assert.equal(
    new URL(await sidebarCaption.getAttribute("href"), base).pathname,
    "/components/view/app-layout"
  )
  assert.equal(await desktop.locator(".surface-directory a").count(), 1)
  await search("블록").clear()
  await desktop.waitForURL(base + "/blocks")
  await items.nth(blocks.length - 1).waitFor()
  await desktop.evaluate(() =>
    window.scrollTo({ top: 6200, behavior: "instant" })
  )
  await desktop.locator(".block-collection-heading").first().waitFor()
  const pinned = await search("블록").boundingBox()
  await search("블록").fill("알림")
  await desktop.waitForURL((url) => url.searchParams.get("q") === "알림")
  const heading = await desktop
    .locator(".block-collection-heading")
    .first()
    .boundingBox()
  const rail = await desktop.locator(".showcase-categories").boundingBox()
  assert.ok(heading.y >= rail.y + rail.height && heading.y < 300)
  assert.equal((await search("블록").boundingBox()).y, pinned.y)
  await search("블록").press("Escape")
  await desktop.waitForURL(base + "/blocks")
  assert.equal(await items.getByText("상세 보기", { exact: true }).count(), 0)
  await detailRoundTrip(desktop, {
    section: "블록",
    path: "/blocks",
    id: "block-sign-in",
    query: "component",
    term: "로그인",
  })

  await tab("컴포넌트").click()
  await desktop.waitForURL(base + "?q=CardFlip")
  assert.equal(await search("컴포넌트").inputValue(), "CardFlip")
  await desktop.goto(base + "/blocks?group=분석&q=목표")
  await desktop.waitForURL(
    (url) =>
      url.searchParams.get("group") === "team" &&
      url.searchParams.get("q") === "목표"
  )
  await item("block-goal").waitFor()
  assert.equal(await search("블록").inputValue(), "목표")
  assert.equal(
    await desktop
      .locator('.category-rail [aria-selected="true"]')
      .getAttribute("aria-description"),
    (await items.count()) + "개"
  )
  const sitemap = await desktop.request.get(
    new URL("/sitemap.xml", base).toString()
  )
  assert.ok(sitemap.ok())
  const pages = await sitemap.text()
  assert.ok(pages.includes("/components/blocks</loc>"))
  assert.ok(!pages.includes("/components/templates</loc>"))
  assert.ok(pages.includes("/components/view/button</loc>"))
  assert.ok(pages.includes("/components/blocks/analytics</loc>"))
  assert.equal(
    new Set(pages.match(/<loc>[^<]+<\/loc>/g)).size,
    pages.match(/<loc>[^<]+<\/loc>/g).length
  )
  await desktop.goto(base + "/templates")
  await desktop.locator(ready).waitFor()
  assert.match(
    await desktop.locator('meta[name="robots"]').getAttribute("content"),
    /noindex/
  )
  assert.equal(await tab("템플릿").count(), 0)
  await items.first().waitFor()
  assert.deepEqual(
    await items
      .evaluateAll((nodes) => nodes.map((el) => el.dataset.showcaseItem))
      .then((ids) => ids.sort()),
    templates.toSorted()
  )
  await item("scenario-dashboard").locator(".showcase-caption").click()
  await desktop.waitForURL(base + "/templates?component=scenario-dashboard")
  const enlarge = desktop.getByRole("button", {
    name: "크게 보기",
    exact: true,
  })
  await enlarge.click()
  const dialog = desktop.getByRole("dialog")
  await dialog.getByRole("combobox", { name: "프로젝트" }).click()
  await desktop.getByRole("option", { name: "팀 블로그", exact: true }).click()
  assert.equal(
    await dialog
      .getByRole("progressbar", { name: "작업 완료율" })
      .getAttribute("aria-valuemax"),
    "32",
    "Expanded template must remain interactive"
  )
  await desktop.keyboard.press("Escape")
  await dialog.waitFor({ state: "hidden" })
  await enlarge.and(desktop.locator(":focus")).waitFor()

  await checkOverflow(desktop, "desktop templates")
  await tab("컴포넌트").click()
  await desktop.waitForURL(base)
  await desktop.goto(base + "/interactions?sample=CardFlip")
  await desktop.waitForURL(base + "?component=scenario-motion#sample-CardFlip")
  await desktop.locator("#sample-CardFlip").waitFor()
  await desktop.goto(base + "/interactions")
  await desktop.waitForURL(base)
  console.log(
    "PASS public components and blocks, direct template previews, search, history and interaction redirects"
  )

  for (const [url, selector] of [
    ["?component=scenario-account", '[data-ui-demo="scenario-account"] input'],
    [
      "?component=scenario-assistant",
      '[data-ui-demo="scenario-assistant"] textarea',
    ],
    ["?component=scenario-motion#sample-BottomTab", "#sample-BottomTab"],
    ["?component=scenario-feedback#sample-CheckRing", "#sample-CheckRing"],
    ["/bookmark-button", "h1"],
  ]) {
    assert.equal((await desktop.goto(base + url)).status(), 200, url)
    await desktop.locator(selector).first().waitFor()
  }
  console.log("PASS legacy component, scenario and anchored collection URLs")
  await desktop.close()

  for (const width of [390, 320]) {
    const mobile = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: true,
      hasTouch: true,
      colorScheme: "dark",
      reducedMotion: "reduce",
    })
    mobile.setDefaultTimeout(12000)
    mobile.on("pageerror", (error) => errors.push(error.message))
    for (const [name, path, total] of sections) {
      const { tabs: list, tab: choose, search: filter } = gallery(mobile)
      assert.equal((await mobile.goto(base + path)).status(), 200)
      await mobile.locator(ready).waitFor()
      await filter(name).waitFor()
      assert.equal(await choose(name).getAttribute("aria-selected"), "true")
      const cards = mobile.locator(
        path ? "li[data-showcase-item]" : "[data-demo]"
      )
      await cards.first().waitFor()
      assert.equal(await cards.count(), total)
      await checkPinnedTabs(mobile, total)
      for (const trigger of await list.getByRole("tab").all()) {
        const box = await trigger.boundingBox()
        assert.ok(box && box.x >= -1 && box.x + box.width <= width + 1)
      }

      assert.equal(await list.getByRole("tab").count(), 2)
      const categories = mobile.getByRole("tablist", {
        name: name + " 분류",
        exact: true,
      })
      const triggers = categories.getByRole("tab")
      assert.equal(await triggers.count(), path ? 7 : 8)
      const rail = mobile.locator(".category-rail")
      await mobile.getByRole("button", { name: "다음 분류 보기" }).tap()
      await mobile.waitForFunction(
        () => document.querySelector(".category-rail").scrollLeft > 0
      )
      await mobile.getByRole("button", { name: "이전 분류 보기" }).tap()
      await mobile.waitForFunction(
        () => document.querySelector(".category-rail").scrollLeft <= 1
      )
      await triggers.first().press("End")
      const last = path ? "support" : "conversation"
      await mobile.waitForURL((url) => url.searchParams.get("group") === last)
      await triggers
        .last()
        .and(mobile.locator("[aria-selected=true]"))
        .waitFor()
      await mobile.reload()
      await mobile.locator(ready).waitFor()
      const r = await rail.boundingBox(),
        t = await triggers.last().boundingBox()
      assert.ok(
        t.x >= r.x - 1 && t.x + t.width <= r.x + r.width + 1,
        last + " not revealed"
      )
      await triggers.last().press("Home")
      await mobile.waitForURL(base + path)
      await triggers.nth(1).tap()
      await mobile.waitForURL(
        (url) =>
          url.searchParams.get("group") === (path ? "getting-started" : "press")
      )
      await checkOverflow(mobile, name + " at " + width + "px")
    }
    await mobile.close()
  }
  console.log(
    "PASS nested tabs, overflow controls, deep links and touch at 390px and 320px"
  )
  assert.deepEqual(errors, [], "browser errors")
} finally {
  await browser.close()
}
