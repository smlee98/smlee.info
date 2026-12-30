import assert from "node:assert/strict"
import fs from "node:fs"

import { launchBrowser } from "../shared/browser.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
// The reference list is a snapshot of the original brief, not the live catalog.
const reference = fs.readFileSync(
  new URL("../../docs/components/REFERENCE.md", import.meta.url),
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
assert.equal(Object.keys(extras).length, 12)
for (const [slug, group] of Object.entries(extras)) {
  assert.ok(!expected.has(slug), slug)
  expected.set(slug, group)
}

// Snapshot from SCENARIO-AUDIT.md. These are query-based details, not the
// pre-existing MDX routes, nor items from the original 148-entry appendix.
const promoted = new Map([
  [
    "bottom-tab",
    { sourceId: "BottomTab", group: "탐색", title: "하단 내비게이션" },
  ],
  [
    "check-result",
    { sourceId: "CheckResult", group: "피드백", title: "완료 표시" },
  ],
  [
    "flip-card",
    { sourceId: "FlipCard", group: "데이터 표시", title: "양면 카드" },
  ],
  [
    "text-typing",
    { sourceId: "TextTyping", group: "타이포그래피", title: "한글 타이핑" },
  ],
  [
    "text-reveal",
    { sourceId: "TextReveal", group: "타이포그래피", title: "문구 등장" },
  ],
  [
    "streaming-text",
    { sourceId: "StreamingText", group: "AI", title: "점진적 응답" },
  ],
  [
    "scroll-header",
    { sourceId: "ScrollHeader", group: "탐색", title: "스크롤 고정 제목" },
  ],
  [
    "scroll-reveal",
    { sourceId: "ScrollReveal", group: "유틸리티", title: "스크롤 등장" },
  ],
  [
    "marquee",
    { sourceId: "Marquee", group: "데이터 표시", title: "흐르는 목록" },
  ],
])
assert.equal(promoted.size, 9)
for (const [slug, { group }] of promoted) {
  assert.ok(!expected.has(slug), slug)
  expected.set(slug, group)
}
const queryDetails = new Map([...originals, ...promoted])
// Keep the independent historical inventory above. The approved Soft Touch
// grouping is a fixed snapshot so a missing card cannot update its own test.
const representatives = [
  ["button", "누르기와 선택", "Button"],
  ["toggle-button", "누르기와 선택", "Toggle"],
  ["emoji-reaction-button", "누르기와 선택", "Reaction"],
  ["checkbox", "누르기와 선택", "Checkbox"],
  ["radio-group", "누르기와 선택", "RadioGroup"],
  ["switch", "누르기와 선택", "Switch"],
  ["slider", "누르기와 선택", "Slider"],
  ["rating", "누르기와 선택", "Rating"],
  ["fieldset", "입력과 편집", "Field"],
  ["input", "입력과 편집", "Input"],
  ["search-field", "입력과 편집", "SearchField"],
  ["number-field", "입력과 편집", "NumberField"],
  ["input-otp", "입력과 편집", "InputOTP"],
  ["select", "입력과 편집", "Select"],
  ["list-box", "입력과 편집", "ListBox"],
  ["combo-box", "입력과 편집", "ComboBox"],
  ["tag-group", "입력과 편집", "TagGroup"],
  ["drop-zone", "입력과 편집", "DropZone"],
  ["rich-text-editor", "입력과 편집", "RichTextEditor"],
  ["color-picker", "입력과 편집", "ColorPicker"],
  ["calendar", "시간과 이동", "Calendar"],
  ["date-picker", "시간과 이동", "DatePicker"],
  ["time-field", "시간과 이동", "TimeField"],
  ["bottom-tab", "시간과 이동", "BottomTab"],
  ["segment", "시간과 이동", "Segment"],
  ["tabs", "시간과 이동", "Tabs"],
  ["breadcrumbs", "시간과 이동", "Breadcrumbs"],
  ["pagination", "시간과 이동", "Pagination"],
  ["stepper", "시간과 이동", "Stepper"],
  ["accordion", "시간과 이동", "Accordion"],
  ["link", "시간과 이동", "Link"],
  ["command", "시간과 이동", "Command"],
  ["dropdown", "오버레이와 피드백", "Menu"],
  ["modal", "오버레이와 피드백", "Dialog"],
  ["sheet", "오버레이와 피드백", "Sheet"],
  ["popover", "오버레이와 피드백", "Popover"],
  ["tooltip", "오버레이와 피드백", "Tooltip"],
  ["toast", "오버레이와 피드백", "Toast"],
  ["alert", "오버레이와 피드백", "Alert"],
  ["progress-bar", "오버레이와 피드백", "Progress"],
  ["meter", "오버레이와 피드백", "Meter"],
  ["skeleton", "오버레이와 피드백", "Loading"],
  ["empty-state", "오버레이와 피드백", "EmptyState"],
  ["card", "콘텐츠와 도구", "Card"],
  ["resizable", "콘텐츠와 도구", "Resizable"],
  ["toolbar", "콘텐츠와 도구", "Toolbar"],
  ["avatar", "콘텐츠와 도구", "Avatar"],
  ["badge", "콘텐츠와 도구", "Badge"],
  ["carousel", "콘텐츠와 도구", "Carousel"],
  ["list-view", "콘텐츠와 도구", "ListView"],
  ["file-tree", "콘텐츠와 도구", "FileTree"],
  ["map", "콘텐츠와 도구", "Map"],
  ["timeline", "콘텐츠와 도구", "Timeline"],
  ["number-value", "숫자와 데이터", "NumberDisplay"],
  ["kpi", "숫자와 데이터", "KPI"],
  ["table", "숫자와 데이터", "Table"],
  ["data-grid", "숫자와 데이터", "DataGrid"],
  ["line-chart", "숫자와 데이터", "TrendChart"],
  ["bar-chart", "숫자와 데이터", "BarChart"],
  ["pie-chart", "숫자와 데이터", "ShareChart"],
  ["radar-chart", "숫자와 데이터", "RadarChart"],
  ["github-contributions", "숫자와 데이터", "ContributionMap"],
  ["agent-progress", "대화와 미디어", "AgentProgress"],
  ["chat-message", "대화와 미디어", "ChatMessage"],
  ["markdown", "대화와 미디어", "Markdown"],
  ["prompt-input", "대화와 미디어", "PromptInput"],
  ["streaming-text", "대화와 미디어", "ResponseStatus"],
  ["audio-player", "대화와 미디어", "AudioPlayer"],
  ["speech-input", "대화와 미디어", "SpeechInput"],
]
const topicTitles = new Map([
  ["typography", "문자와 단축키"],
  ["surface", "면과 구분"],
  ["flip-card", "표면의 반응"],
  ["scroll-header", "스크롤과 읽기"],
])
const expectedNames = new Map(
  representatives.map(([slug, , name]) => [slug, name])
)
const variants = new Map([
  ["button-group", "button"],
  ["close-button", "button"],
  ["copy-button", "button"],
  ["pressable-feedback", "button"],
  ["bookmark-button", "toggle-button"],
  ["toggle-button-group", "toggle-button"],
  ["emoji-picker", "emoji-reaction-button"],
  ["checkbox-group", "checkbox"],
  ["checkbox-button-group", "checkbox"],
  ["radio-button-group", "radio-group"],
  ["cell-switch", "switch"],
  ["cell-slider", "slider"],
  ["description", "fieldset"],
  ["field-error", "fieldset"],
  ["label", "fieldset"],
  ["error-message", "fieldset"],
  ["input-group", "input"],
  ["text-area", "input"],
  ["text-field", "input"],
  ["number-stepper", "number-field"],
  ["native-select", "select"],
  ["inline-select", "select"],
  ["cell-select", "select"],
  ["autocomplete", "combo-box"],
  ["color-area", "color-picker"],
  ["color-field", "color-picker"],
  ["color-slider", "color-picker"],
  ["color-swatch", "color-picker"],
  ["color-swatch-picker", "color-picker"],
  ["cell-color-picker", "color-picker"],
  ["range-calendar", "calendar"],
  ["date-field", "date-picker"],
  ["date-range-picker", "date-picker"],
  ["disclosure", "accordion"],
  ["disclosure-group", "accordion"],
  ["context-menu", "dropdown"],
  ["alert-dialog", "modal"],
  ["drawer", "sheet"],
  ["hover-card", "popover"],
  ["check-result", "toast"],
  ["progress-circle", "progress-bar"],
  ["progress-ring", "progress-bar"],
  ["spinner", "skeleton"],
  ["loader", "skeleton"],
  ["chat-loader", "skeleton"],
  ["item-card", "card"],
  ["item-card-group", "card"],
  ["action-bar", "toolbar"],
  ["avatar-group", "avatar"],
  ["chip", "badge"],
  ["number-roll", "number-value"],
  ["kpi-group", "kpi"],
  ["trend-chip", "kpi"],
  ["area-chart", "line-chart"],
  ["composed-chart", "line-chart"],
  ["chart-tooltip", "line-chart"],
  ["radial-chart", "pie-chart"],
  ["chain-of-thought", "agent-progress"],
  ["reasoning", "agent-progress"],
  ["chat-message-actions", "chat-message"],
  ["chat-source", "chat-message"],
  ["chat-tool", "chat-message"],
  ["code-block", "markdown"],
  ["chat-attachment", "prompt-input"],
  ["model-selector", "prompt-input"],
  ["prompt-suggestion", "prompt-input"],
  ["text-shimmer", "streaming-text"],
  ["thinking-indicator", "streaming-text"],
  ["waveform", "audio-player"],
  ["mic-selector", "speech-input"],
  ["voice-visualizer", "speech-input"],
])
const blockExamples = [
  "form",
  "agenda",
  "navbar",
  "approval-card",
  "sidebar",
  "app-layout",
  "kanban",
  "widget",
  "chat-conversation",
  "chat-list-view",
  "typography",
  "kbd",
  "middle-truncation",
  "surface",
  "separator",
  "chevrons-up-down-icon",
  "icon-swap",
  "text-flip",
  "text-reveal",
  "text-typing",
  "marquee",
  "flip-card",
  "holo-card",
  "dot-grid-spotlight",
  "haptic",
  "scroll-header",
  "floating-toc",
  "scroll-reveal",
  "scroll-shadow",
]
const hiddenDetails = new Set([...variants.keys(), ...blockExamples])
assert.deepEqual(
  [...expected.keys()].sort(),
  [...expectedNames.keys(), ...hiddenDetails].sort()
)
expected.clear()
for (const [slug, group] of representatives) expected.set(slug, group)
for (const owner of variants.values()) assert.ok(expected.has(owner), owner)
assert.equal(expected.size, 69)
assert.equal(queryDetails.size, 157)
const groups = Map.groupBy(expected.keys(), (slug) => expected.get(slug))
assert.equal(groups.size, 7)

const browser = await launchBrowser()
const errors = []
const newPage = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 940 } })
  p.setDefaultTimeout(16000)
  p.on("pageerror", (error) => errors.push(error.message))
  return p
}
async function open(page, params = {}) {
  const url = new URL(
    params.component ? "/components/view/" + params.component : "/components",
    site
  )
  for (const [key, value] of Object.entries(params))
    if (key !== "component") url.searchParams.set(key, value)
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
  // A debounced search can swap equally sized sets; wait for the requested
  // inventory, not only its length.
  await page
    .waitForFunction(
      (expected) =>
        Array.from(
          document.querySelectorAll("[data-demo]"),
          (card) => card.dataset.demo
        )
          .sort()
          .join(",") === expected,
      sorted.join(",")
    )
    .catch(async (err) => {
      const got = await actual(page)
      const missing = sorted.filter((slug) => !got.includes(slug))
      const unexpected = got.filter((slug) => !sorted.includes(slug))
      throw new Error(
        `${label}: expected ${sorted.length}, got ${got.length}; missing [${missing}], unexpected [${unexpected}]`,
        { cause: err }
      )
    })
  assert.deepEqual((await actual(page)).sort(), sorted, label)
}
const summary = {
  appendix: originals.size,
  extras: Object.keys(extras).length,
  promoted: promoted.size,
  hidden: hiddenDetails.size,
  variants: variants.size,
  blockExamples: blockExamples.length,
  all: expected.size,
  filters: {},
  search: {},
  details: { system: 0, legacy: 0, promoted: 0 },
}
try {
  const page = await newPage()
  await open(page)
  await page.locator('[data-gallery-ready="true"]').waitFor()
  await assertCards(page, expected.keys(), "all cards")
  assert.deepEqual((await actual(page)).slice(0, 3), [
    "time-field",
    "switch",
    "bottom-tab",
  ])
  const entries = await page
    .locator("[data-demo]")
    .evaluateAll((nodes) =>
      nodes.map((node) => [
        node.dataset.demo,
        node.querySelector(".showcase-caption")?.textContent.trim(),
        node.querySelector(".showcase-caption")?.getAttribute("href"),
        node.querySelectorAll("a.showcase-caption").length,
        node.querySelectorAll(
          ".showcase-caption svg.lucide-arrow-up-right[aria-hidden=true]"
        ).length,
      ])
    )
  for (const [slug, title, href, links, arrows] of entries) {
    const source = queryDetails.get(slug)
    assert.equal(title, expectedNames.get(slug), slug)
    assert.equal(links, 1, slug)
    assert.equal(arrows, 1, slug)
    assert.equal(href, (source ? "/components/view/" : "/components/") + slug)
  }
  const filter = page.getByRole("tablist", { name: "컴포넌트 분류" })
  for (const [group, slugs] of groups) {
    await filter.getByRole("tab", { name: group, exact: true }).click()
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
      legacy: slugs.filter((slug) => Object.hasOwn(extras, slug)).length,
      promoted: slugs.filter((slug) => promoted.has(slug)).length,
      total: slugs.length,
    }
  }
  await filter.getByRole("tab", { name: "전체", exact: true }).click()
  await assertCards(page, expected.keys(), "restored")
  const search = page.getByRole("searchbox", { name: "컴포넌트 검색" })
  for (const [query, slug] of [
    ["고객에게없는검색어", null],
    ["DATE RANGE PICKER", "date-picker"],
    ["즐겨찾기", "toggle-button"],
    ["할 일 체크".normalize("NFD"), "checkbox"],
    ["파형 탐색", "audio-player"],
    ["BottomTab", "bottom-tab"],
    ["하단 내비게이션", "bottom-tab"],
    ["CheckRing", "toast"],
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
  for (const [query, slug] of [
    ["StickyNavigation", "scroll-header"],
    ["TextStagger", "text-flip"],
    ["MarqueeCross", "text-flip"],
  ]) {
    await search.fill(query)
    await page
      .locator('.surface-directory [data-showcase-item="' + slug + '"]')
      .waitFor()
    await assertCards(page, [], query)
  }
  for (const [query, slug] of [
    ["NumberStepper", "number-field"],
    ["NumberField", "number-field"],
    ["Radio Group", "radio-group"],
    ["라디오", "radio-group"],
    ["배송 방법", "radio-group"],
    ["ㅂㅅㅂㅂ", "radio-group"],
    ...[...variants].filter(([slug]) =>
      ["radio-button-group", "checkbox-button-group"].includes(slug)
    ),
  ]) {
    await search.fill(query)
    await assertCards(page, [slug], query)
    if (slug === "radio-group") {
      const caption = page.locator(
        '[data-demo="radio-group"] .showcase-caption'
      )
      assert.equal((await caption.textContent()).trim(), "RadioGroup")
    }
    summary.search[query] = (await actual(page)).length
  }
  for (const [child, owner] of variants) {
    await search.fill(child)
    const card = page.locator('[data-demo="' + owner + '"]')
    await card.waitFor()
    const expectedHref =
      (queryDetails.has(child) ? "/components/view/" : "/components/") + child
    const match = card.locator("a.showcase-caption")
    await page.waitForURL((url) => url.searchParams.get("q") === child)
    await page.waitForFunction(
      ([owner, expected]) =>
        document.querySelector('[data-demo="' + owner + '"] .showcase-caption')
          ?.pathname === expected,
      [owner, expectedHref]
    )
    const target = new URL(await match.getAttribute("href"), site)
    assert.equal(target.pathname, expectedHref, child)
  }
  await search.fill("NumberRoll")
  await assertCards(page, ["number-value"], "NumberRoll")
  assert.equal((await actual(page))[0], "number-value")
  summary.search.NumberRoll = (await actual(page)).length
  await search.clear()
  await assertCards(page, expected.keys(), "search cleared")
  await page.locator('[data-demo="button"] [data-show-code]').click()
  await page.waitForURL((url) => url.pathname === "/components/view/button")
  await page.getByRole("button", { name: "목록으로" }).click()
  await assertCards(page, expected.keys(), "detail back")
  await page.close()

  // Real detail pages, including the dynamic example and the registry source
  // loaded by the detail panel. Check one route at a time so concurrent
  // navigations do not compete for chunks on the development server.
  const p = await newPage()
  p.on("requestfailed", (request) => {
    if (
      request.resourceType() === "script" &&
      request.failure()?.errorText !== "net::ERR_ABORTED"
    ) {
      console.error(p.url(), request.url(), request.failure()?.errorText)
    }
  })
  try {
    // Several original documents are variants or foundation examples now.
    // Check the real document routes and their own install targets.
    for (const slug of Object.keys(extras)) {
      const response = await p.goto(new URL("/components/" + slug, site).href, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      })
      assert.equal(response.status(), 200, slug)
      await p.locator("#component-heading").waitFor()
      await p.locator(".showcase-detail").first().waitFor()
      await p
        .getByText("/r/demo-" + slug + ".json")
        .first()
        .waitFor()
      summary.details.legacy++
    }
    for (const [slug, { sourceId }] of queryDetails) {
      await open(p, { component: slug })
      await p.waitForLoadState("load")
      const heading = p.locator("#component-heading")
      await heading.waitFor()
      const text = await heading.innerText()
      assert.equal(
        text.trim(),
        expectedNames.get(slug) ?? topicTitles.get(slug) ?? sourceId,
        slug
      )
      const frame = p.locator(
        '[data-ui-demo="' + slug + '"][data-detail="true"]'
      )
      await frame.waitFor()
      await p.waitForFunction(
        (id) => {
          const example = document.querySelector(
            '[data-ui-demo="' + id + '"][data-detail="true"]'
          )
          return (
            example?.children.length &&
            !example.querySelector("[data-preview-loading]") &&
            !example.firstElementChild?.textContent.startsWith("불러오는 중")
          )
        },
        slug,
        { polling: 100 }
      )
      await p
        .locator("article pre")
        .filter({ hasText: /export (?:default |\{[^}]*\bdefault\b)/ })
        .waitFor()
      if (promoted.has(slug)) summary.details.promoted++
      else summary.details.system++
    }
  } catch (error) {
    throw new Error(
      "Detail check failed at " + p.url() + " " + errors.join("\n"),
      { cause: error }
    )
  } finally {
    await p.close()
  }
  assert.equal(summary.details.system, originals.size)
  assert.equal(summary.details.legacy, Object.keys(extras).length)
  assert.equal(summary.details.promoted, promoted.size)
  assert.deepEqual(errors, [])
  console.log(JSON.stringify(summary, null, 2))
} finally {
  await browser.close()
}
