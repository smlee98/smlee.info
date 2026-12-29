import assert from "node:assert/strict"
import fs from "node:fs"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const b = await launchBrowser()
const p = await b.newPage({
  viewport: { width: 1440, height: 925 },
  permissions: ["clipboard-read", "clipboard-write"],
})
const errors = []
p.setDefaultTimeout(5500)
p.on("pageerror", (e) => errors.push(e.message))
const shots = ".omx/hero/core/"
fs.mkdirSync(shots, { recursive: true })
async function choose(demo, label, name) {
  const trigger = demo.getByRole("combobox", { name: label, exact: true })
  await trigger.press("Enter")
  const option = p.getByRole("option", { name, exact: true })
  await option.click()
  await p.locator("[data-slot=select-content]").waitFor({ state: "hidden" })
}
const cases = {
  button: async (d) => {
    const button = d.getByRole("button", { name: /변경사항 저장|저장했어요/ })
    const opts = d.locator("[data-slot=demo-controls]")
    // Only the save button is server-rendered. Time the interaction from
    // mounted controls rather than including hydration in the hover budget.
    await opts.waitFor({ state: "attached" })
    const resting = await opts.evaluate(async (el) => {
      await document.fonts.ready
      // Let the initial hidden style paint before sending the pointer event.
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      )
      const style = getComputedStyle(el)
      return [style.opacity, style.transitionDuration, style.transitionDelay]
    })
    assert.deepEqual(resting, ["0", "0.17s, 0.19s", "0s, 0s"])
    await d.hover()
    await p.waitForTimeout(220)
    assert.equal(await opts.evaluate((el) => getComputedStyle(el).opacity), "1")
    const rect = await button.boundingBox()
    assert.equal(rect.height, 56)
    await button.hover()
    await p.mouse.down()
    for (const delay of [0, 90, 190]) {
      await p.waitForTimeout(delay)
      await d.screenshot({ path: shots + "press-" + delay + ".png" })
    }
    assert.ok(
      Math.abs(
        Number(
          await button.evaluate((el) => getComputedStyle(el, "::before").scale)
        ) - 0.982
      ) < 0.001
    )
    assert.deepEqual(await button.boundingBox(), rect)
    await p.mouse.move(rect.x - 50, rect.y - 25)
    await p.mouse.up()
    await p.waitForTimeout(310)
    assert.equal(await button.isEnabled(), true)
    await button.press("Space")
    assert.ok(await button.isDisabled())
    await expectToast(d, "변경사항을 저장했어요.", "저장했어요")
    assert.equal(await button.innerText(), "변경사항 저장")
    assert.ok(await button.isEnabled())
    assert.equal((await button.boundingBox()).width, rect.width)
    for (const [variant, label] of Object.entries({
      default: "기본",
      secondary: "보조",
      tertiary: "은은하게",
      outline: "테두리",
      ghost: "투명",
      destructive: "위험",
      "destructive-soft": "위험 · 연하게",
      link: "링크",
    })) {
      await choose(d, "버튼 스타일", label)
      assert.equal(await button.getAttribute("data-variant"), variant)
    }
    await choose(d, "버튼 크기", "크게")
    assert.equal((await button.boundingBox()).height, 56)
  },
  "button-group": async (d) => {
    await d.getByLabel("파일 형식").click()
    await p.getByRole("menuitem", { name: "CSV" }).click()
    await d.getByRole("button", { name: "CSV 내보내기" }).click()
    await expectToast(d, "CSV 파일을 준비했어요.", "준비했어요")
    await d.getByRole("button", { name: "CSV 내보내기" }).waitFor()
  },
  "close-button": async (d) => {
    await d.getByLabel("닫기").click()
    await p.waitForFunction(
      () => document.activeElement.textContent === "안내 다시 보기"
    )
    assert.ok(
      await d
        .getByRole("button", { name: "안내 다시 보기" })
        .evaluate((el) => el === document.activeElement)
    )
  },
  "toggle-button": async (d) => {
    const el = d.getByRole("button")
    await el.press("Space")
    assert.equal(await el.getAttribute("aria-pressed"), "true")
  },
  "toggle-button-group": async (d) => {
    const toggles = d.getByRole("radio")
    await toggles.nth(0).click()
    await toggles.nth(1).click()
    assert.equal(
      await d.locator("p").evaluate((e) => getComputedStyle(e).textAlign),
      "center"
    )
    await toggles.last().press("ArrowRight")
    const left = d.getByRole("radio", { name: "왼쪽" })
    await left.and(p.locator(":focus")).waitFor()
    await left.press("Space")
    assert.equal(await left.getAttribute("aria-checked"), "true")
    assert.equal(
      await d.locator("p").evaluate((e) => getComputedStyle(e).textAlign),
      "left"
    )
  },
  alert: async (d) => {
    await d.getByText("재시도").click()
    await d.getByRole("status").getByText("연결됨").waitFor()
    assert.equal(await d.getByRole("status").count(), 1)
  },
  meter: async (d) => {
    assert.equal(await d.locator("meter").evaluate((m) => m.value / m.max), 0.6)
    await d.screenshot({ path: shots + "meter.png" })
  },
  "progress-bar": async (d) => {
    const bar = d.getByRole("progressbar")
    for (const value of ["80", "100", null, "20"]) {
      await d.getByRole("button").click()
      assert.equal(await bar.getAttribute("aria-valuenow"), value)
    }
  },
  "progress-circle": async (d) => {
    const bars = d.getByRole("progressbar")
    assert.equal(await bars.first().getAttribute("aria-valuenow"), "60")
    assert.equal(await bars.count(), 1)
    assert.equal(
      await d.locator("circle").nth(1).getAttribute("stroke-dashoffset"),
      "40"
    )
  },
  skeleton: async (d) => {
    const loading = d.locator("[data-slot=skeleton]")
    assert.equal(await loading.count(), 0)
    await d.getByRole("button").click()
    assert.equal(await loading.count(), 0)
    await loading.first().waitFor()
    assert.equal(await loading.count(), 3)
    await loading.first().waitFor({ state: "detached" })
  },
  spinner: async (d) => {
    const status = d.getByRole("status")
    await d.getByRole("button", { name: "새로고침" }).press("Space")
    await status.getByText("업데이트 중").waitFor()
    await expectToast(d, "받은 편지함을 업데이트했어요.", "최신 상태예요.")
  },
  card: async (d) => {
    await d.getByLabel("저장").click()
    assert.equal(
      await d.getByLabel("저장").getAttribute("aria-pressed"),
      "true"
    )
    await d.getByRole("button", { name: "문서 미리보기" }).click()
    await d.getByText(/자주 쓰는 버튼과 입력 예제/).waitFor()
  },
  separator: async (d) => {
    assert.equal(await d.getByRole("separator").count(), 1)
    assert.equal(
      await d
        .locator("[data-orientation=vertical]")
        .evaluate((el) => el.offsetWidth),
      1
    )
  },
  surface: async (d) => {
    assert.equal(
      new Set(
        await d
          .locator("[data-slot=surface]")
          .evaluateAll((els) =>
            els.map((el) => getComputedStyle(el).backgroundColor)
          )
      ).size,
      3
    )
  },
  toolbar: async (d) => {
    await d.getByLabel("굵게").press("ArrowRight")
    await p.waitForFunction(
      () => document.activeElement.getAttribute("aria-label") === "기울임"
    )
    assert.equal(
      await p.evaluate(() => document.activeElement.getAttribute("aria-label")),
      "기울임"
    )
    await p.keyboard.press("Space")
    assert.equal(
      await d.locator("p").evaluate((el) => el.style.fontStyle),
      "italic"
    )
    await d.getByLabel("서식 지우기").click()
    assert.equal(
      await d.locator("p").evaluate((el) => el.style.fontStyle),
      "normal"
    )
  },
  avatar: async (d) => {
    await d.getByRole("img").waitFor()
    assert.ok(await d.locator("img").evaluate((el) => el.naturalWidth > 0))
    assert.equal(await d.locator("[data-slot=avatar-fallback]").count(), 2)
  },
  "avatar-group": async (d) => {
    assert.equal(await d.locator("[data-slot=avatar]").count(), 3)
    await d.getByText("+2").click()
    await p
      .getByRole("dialog", { name: "참여자" })
      .getByText(/이연우/)
      .waitFor()
    await p.keyboard.press("Escape")
  },
  kbd: async (d) => {
    assert.equal(await d.locator("kbd > kbd").count(), 2)
    const trigger = d.getByRole("button", { name: "예제 검색" })
    const apple = await p.evaluate(() =>
      /Mac|iPhone|iPad|iPod/.test(navigator.platform)
    )
    const keys = apple ? "Meta+K" : "Control+K"
    assert.equal(await trigger.getAttribute("aria-keyshortcuts"), keys)
    assert.deepEqual(await d.locator("kbd > kbd").allTextContents(), [
      apple ? "⌘" : "Ctrl",
      "K",
    ])
    await trigger.press(keys)
    const search = p.getByRole("searchbox", { name: "예제 이름" })
    await search.and(p.locator(":focus")).waitFor()
    await search.fill("라벨")
    await p
      .getByRole("list", { name: "검색 결과" })
      .getByText("입력 라벨")
      .waitFor()
    await p.waitForTimeout(320)
    assert.equal(
      await p.getByLabel("사이트 검색어", { exact: true }).count(),
      0
    )
    assert.ok(await search.evaluate((el) => el === document.activeElement))
    await search.press("Escape")
    await p
      .getByRole("dialog", { name: "예제 검색" })
      .waitFor({ state: "hidden" })
    await trigger.and(p.locator(":focus")).waitFor()
  },
  typography: async (d) => {
    await d.getByRole("heading", { level: 2 }).waitFor()
    assert.equal(await d.locator("code").innerText(), "Button")
  },
  badge: async (d) => {
    await d.getByLabel("새 소식 8개").waitFor()
    assert.equal(await d.locator("[data-slot=badge]").count(), 2)
    await choose(d, "알림 개수", "100")
    await d.getByText("99+", { exact: true }).waitFor()
    await choose(d, "알림 개수", "0")
    await d.getByLabel("새 소식 100개").waitFor({ state: "detached" })
    assert.equal(await d.locator("[data-slot=badge]").count(), 1)
  },
  chip: async (d) => {
    assert.equal(
      new Set(
        await d
          .locator("[data-slot=badge]")
          .evaluateAll((els) =>
            els.map((el) => getComputedStyle(el).backgroundColor)
          )
      ).size,
      3
    )
  },
  table: async (d) => {
    await d.getByText("6건 중 0건 선택").waitFor()
    await d.getByLabel("현재 행 전체 선택").click()
    await d.getByText("6건 중 6건 선택").waitFor()
    await d.getByText("작업", { exact: true }).click()
    assert.equal(
      await d.locator("th").nth(1).getAttribute("aria-sort"),
      "ascending"
    )
    const width = d.getByRole("separator", { name: "작업 너비" })
    const initial = Number(await width.getAttribute("aria-valuenow"))
    assert.ok(initial >= Number(await width.getAttribute("aria-valuemin")))
    await width.press("ArrowRight")
    assert.equal(Number(await width.getAttribute("aria-valuenow")), initial + 8)
    await d.getByText("기간 선택").click()
    await p.getByLabel("시작일").fill("2100-01-01")
    await p.getByLabel("종료일").fill("2100-02-01")
    await p.keyboard.press("Escape")
    await d.getByText("표시할 항목이 없어요.").waitFor()
    await d.getByRole("button", { name: "초기화" }).click()
    await d.getByText("6건 중 0건 선택").waitFor()
  },
  "scroll-shadow": async (d) => {
    const region = d.getByRole("region")
    const mask = () => region.evaluate((el) => getComputedStyle(el).maskImage)
    const initial = await mask()
    await region.evaluate((el) => {
      el.scrollTop = el.scrollHeight
    })
    await p.waitForFunction(
      (initial) =>
        getComputedStyle(document.querySelector('[data-slot="scroll-shadow"]'))
          .maskImage !== initial,
      initial
    )
    assert.notEqual(await mask(), initial)
    await region.evaluate((el) => {
      el.style.height = "600px"
    })
    await p.waitForFunction(
      () =>
        !getComputedStyle(
          document.querySelector('[data-slot="scroll-shadow"]')
        ).maskImage.includes("rgba")
    )
    assert.doesNotMatch(await mask(), /transparent|rgba\(0, 0, 0, 0\)/)
  },
  "emoji-reaction-button": async (d) => {
    const e = d.getByRole("button").first()
    await e.click()
    assert.match(await e.innerText(), /11/)
    await e.click()
    assert.match(await e.innerText(), /12/)
  },
  "number-value": async (d) => {
    await d.getByLabel("천 원 더하기").click()
    await d
      .locator("[data-slot=number-value] .sr-only")
      .filter({ hasText: "₩100,000" })
      .waitFor()
    assert.equal(
      await d.locator("[data-slot=number-value] > [aria-hidden]").textContent(),
      "₩100,000"
    )
  },
  "pressable-feedback": async (d) => {
    const btn = d.getByText("보내기")
    await btn.click()
    assert.ok(await btn.isDisabled())
    await expectToast(d, "메시지를 보냈어요.", "1건 보냈어요")
    await d.getByText("1건", { exact: true }).waitFor()
  },
  rating: async (d) => {
    await d
      .getByRole("radio", { name: "4점" })
      .press("ArrowRight", { delay: 80 })
    await d.locator("output").filter({ hasText: "5점" }).waitFor()
    assert.equal(await d.locator("output").innerText(), "5점")
  },
  "trend-chip": async (d) => {
    assert.deepEqual(await d.locator("[data-slot=badge]").allTextContents(), [
      "+15.4%",
      "-2.1%",
      "0%",
    ])
    await d.getByRole("radio", { name: "지난달 대비" }).click()
    assert.deepEqual(await d.locator("[data-slot=badge]").allTextContents(), [
      "0%",
      "+8%",
      "+5.4%",
    ])
    assert.match(await d.locator("dd").first().innerText(), /변동 없음/)
    assert.match(await d.locator("dd").nth(1).innerText(), /악화/)
  },
}
try {
  await p.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 })
  await p.waitForSelector("[data-ui-demo=button] button")
  for (const [slug, run] of Object.entries(cases)) {
    if (process.argv.length > 2 && !process.argv.includes(slug)) continue
    const detail = slug === "pressable-feedback"
    if (detail) {
      await p.goto(base + "/view/" + slug, {
        waitUntil: "load",
        timeout: 60000,
      })
      await p.locator("[data-gallery-ready=true]").waitFor()
    }
    const d = p.locator('[data-ui-demo="' + slug + '"]')
    try {
      await d.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" })
      )
      await d
        .locator(
          "> :not([data-preview-loading]):not([role=status]), > svg, > [role=status]:not(span)"
        )
        .first()
        .waitFor()
      await p.waitForTimeout(150)
      await run(d)
      console.log("passed", slug)
    } catch (e) {
      errors.push(slug + ": " + e.message.slice(0, 350))
      await p.keyboard.press("Escape")
    } finally {
      if (detail) {
        await p.getByRole("button", { name: "목록으로", exact: true }).click()
        await p.waitForURL(base)
        await p.locator("[data-demo=button]").waitFor()
      }
    }
  }
  const mobile = await b.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 375, height: 812 },
  })
  await mobile.goto(base + "?component=button")
  const touchButton = mobile.getByRole("button", {
    name: /변경사항 저장|저장했어요/,
  })
  const box = await touchButton.boundingBox()
  const client = await mobile.context().newCDPSession(mobile)
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + 5, y: box.y + 5 }],
  })
  await client.send("Input.dispatchTouchEvent", {
    type: "touchCancel",
    touchPoints: [],
  })
  await mobile.waitForTimeout(340)
  assert.equal(await touchButton.isEnabled(), true)
  assert.ok(
    ["none", "1"].includes(
      await touchButton.evaluate((el) => getComputedStyle(el).scale)
    )
  )
  await touchButton.tap()
  await mobile.locator('[data-slot="button"][aria-busy=true]').waitFor()
  await mobile.close()
  const search = p.getByRole("searchbox", { name: "컴포넌트 검색" })
  const categories = p.getByRole("tablist", { name: "컴포넌트 분류" })
  await categories.getByRole("tab", { name: "버튼", exact: true }).click()
  await p.waitForFunction(
    () => document.querySelectorAll("[data-demo]").length === 8
  )
  await search.fill("복사")
  await p.locator("[data-demo=copy-button]").waitFor()
  assert.equal(await p.locator("[data-demo]").count(), 1)
  await categories.getByRole("tab", { name: "전체", exact: true }).click()
  await search.fill("체크박스")
  await p.locator("[data-ui-demo=checkbox]").waitFor()
  // Open the result as soon as it renders, before a throttled URL update.
  await p.getByRole("link", { name: "Checkbox", exact: true }).click()
  await p.waitForFunction(() =>
    document.querySelector(".code-panel pre")?.textContent.includes("import")
  )
  await p.getByText("코드 복사", { exact: true }).click()
  const firstCopy = await expectToast(
    p.locator(".code-panel"),
    "코드를 복사했어요.",
    "복사했어요"
  )
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /import.*Checkbox/
  )
  await firstCopy.waitFor({ state: "hidden" })
  await p.getByText("목록으로", { exact: true }).click()
  await p.locator("[data-demo=checkbox] .showcase-caption").waitFor()
  const returned = new URL(p.url())
  assert.equal(returned.searchParams.get("q"), "체크박스")
  assert.equal(returned.searchParams.has("group"), false)
  assert.equal(await search.inputValue(), "체크박스")
  await p.waitForFunction(
    () =>
      document.activeElement
        ?.closest("[data-demo]")
        ?.getAttribute("data-demo") === "checkbox"
  )
  await search.fill("Button")
  const preview = p.locator("[data-ui-demo=button]")
  await preview.hover()
  await choose(preview, "버튼 스타일", "테두리")
  await choose(preview, "버튼 크기", "크게")
  await p.locator("[data-demo=button] [data-show-code]").click()
  await p
    .locator(".code-panel pre")
    .filter({ hasText: 'variant = "outline"' })
    .waitFor()
  assert.match(await p.locator(".code-panel pre").textContent(), /size = "lg"/)
  await p.getByText("사용한 Props와 접근성", { exact: true }).click()
  await p.locator("dd code").filter({ hasText: "onClick" }).waitFor()
  await choose(preview, "버튼 스타일", "보조")
  await p.getByText("코드 복사", { exact: true }).click()
  await expectToast(
    p.locator(".code-panel"),
    "코드를 복사했어요.",
    "복사했어요"
  )
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /variant = "secondary"/
  )
  await p.getByText("목록으로", { exact: true }).click()
  await p.locator("[data-demo=button]").waitFor()
  assert.equal(await preview.getByLabel("버튼 스타일").innerText(), "보조")
  await p.locator("[data-ui-demo=button] button").first().waitFor()
  const palette = p.getByRole("group", { name: "강조 색상", exact: true })
  await palette.getByRole("radio", { name: "파랑" }).press("ArrowRight")
  await palette.getByRole("radio", { name: "보라", checked: true }).waitFor()
  await p.waitForFunction(
    () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--ui-action")
        .trim() === "#7045d9"
  )
  const bookmark = p.locator("[data-demo=bookmark-button]")
  await bookmark.hover()
  const icon = bookmark.getByRole("button", { name: "북마크" })
  assert.equal(
    await icon.evaluate((el) => el.style.getPropertyValue("--bookmark-color")),
    "#7045d9"
  )
  assert.equal(
    await bookmark.locator("[data-slot=color-swatch-picker]").count(),
    0
  )
  await bookmark.getByText("저장 안 함", { exact: true }).click()
  assert.equal(await icon.getAttribute("aria-pressed"), "false")
  await search.fill("TextFlip")
  const flip = p.locator("[data-demo=text-flip]")
  await flip.hover()
  const text = flip.getByRole("textbox")
  assert.equal(await text.getAttribute("data-slot"), "input")
  await text.fill("안녕,반가워")
  const interval = flip.getByRole("combobox", { name: "전환 간격" })
  await interval.click()
  await p.mouse.move(5, 5)
  await p.waitForTimeout(260)
  assert.equal(
    await flip
      .locator('[role="group"][aria-label$="설정"]')
      .evaluate((el) => getComputedStyle(el).opacity),
    "1"
  )
  await p.getByRole("option", { name: "3초" }).click()
  assert.match(await interval.innerText(), /3초/)
  assert.equal(await text.inputValue(), "안녕,반가워")
  await search.fill("Button")
  await p.getByRole("switch", { name: "동작 줄이기" }).click()
  assert.equal(
    await p
      .locator("[data-ui-demo=button] button")
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration),
    "0s"
  )
  console.log("verified gallery search, source, clipboard and motion controls")
} finally {
  console.log("errors", errors)
  await b.close()
}
assert.deepEqual(errors, [])
