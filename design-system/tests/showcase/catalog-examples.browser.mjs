import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const browser = await launchBrowser()
const page = await browser.newPage({
  viewport: { width: 1440, height: 960 },
  reducedMotion: "reduce",
})
page.setDefaultTimeout(15000)
page.setDefaultNavigationTimeout(60000)
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
const button = (root, name) => root.getByRole("button", { name, exact: true })
const visible = (root, text) => root.getByText(text, { exact: true }).waitFor()
const option = (name) => page.getByRole("option", { name, exact: true })
const focused = (control) => control.and(page.locator(":focus")).waitFor()

const blockOwners = new Map([
  ["sidebar", "sidebar"],
  ["app-layout", "sidebar"],
  ["navbar", "section-nav"],
  ["form", "edit-profile"],
])

const examples = {
  "checkbox-group": async (demo) => {
    const all = demo.getByRole("checkbox", { name: "전체 선택" })
    assert.equal(await all.getAttribute("aria-checked"), "mixed")
    await all.click()
    await visible(demo, "2개 채널 선택")
    await demo.getByRole("checkbox", { name: "앱 알림" }).click()
    assert.equal(await all.getAttribute("aria-checked"), "mixed")
    await all.click()
    await all.click()
    await visible(demo, "한 채널 이상 선택해 주세요.")
  },
  "checkbox-button-group": async (demo) => {
    const friday = demo.getByRole("checkbox", { name: "금" })
    await friday.press("Space")
    await visible(demo, "월 · 금")
    await demo.getByRole("checkbox", { name: "월" }).click()
    await visible(demo.locator("output"), "금")
    assert.equal(await demo.locator("output").innerText(), "금")
  },
  "radio-button-group": async (demo) => {
    await demo.getByRole("radio", { name: "월간" }).press("ArrowRight")
    await demo.getByRole("radio", { name: "연간", checked: true }).waitFor()
    await visible(demo, "월 9,900원")
    assert.equal(await demo.getByRole("radio", { checked: true }).count(), 1)
  },
  "disclosure-group": async (demo) => {
    const shipping = button(demo, "배송")
    const returns = button(demo, "교환과 반품")
    await returns.click()
    await demo.getByText(/7일 이내/).waitFor()
    await demo.getByText(/이틀 안에/).waitFor()
    await shipping.click()
    assert.equal(await shipping.getAttribute("aria-expanded"), "false")
    assert.equal(await returns.getAttribute("aria-expanded"), "true")
    await returns.click()
    assert.equal(await returns.getAttribute("aria-expanded"), "false")
  },
  "text-field": async (demo) => {
    const input = demo.getByRole("textbox", { name: "이메일" })
    const label = demo.locator("label").filter({ hasText: "이메일" })
    const position = async () => (await label.boundingBox()).y
    await input.fill("")
    await input.press("Tab")
    const resting = await position()
    await input.focus()
    assert.ok((await position()) < resting)
    await input.fill("team@example.com")
    await input.press("Tab")
    assert.ok((await position()) < resting)
    await button(demo, "입력값 지우기").click()
    await focused(input)
    assert.equal(await input.inputValue(), "")
  },
  "error-message": async (demo) => {
    const input = demo.getByRole("textbox", { name: "이메일" })
    await input.fill("team@")
    await button(demo, "다시 확인").click()
    await focused(input)
    assert.equal(await input.getAttribute("aria-invalid"), "true")
    assert.equal(
      await input.evaluate(
        (el) =>
          document.getElementById(el.getAttribute("aria-describedby"))
            ?.textContent
      ),
      "이메일 주소를 끝까지 입력해 주세요."
    )
    await input.fill("team@example.com")
    assert.equal(await input.getAttribute("aria-invalid"), "false")
    assert.equal(await input.getAttribute("aria-describedby"), null)
    await button(demo, "다시 확인").click()
    await expectToast(demo, "이메일 주소를 확인했어요.")
  },
  "inline-select": async (demo) => {
    await demo.getByRole("combobox", { name: "요일" }).click()
    await option("금요일").click()
    assert.match(await demo.innerText(), /매주\s*금요일\s*에 알려줘요/)
  },
  "cell-select": async (demo) => {
    const cell = demo.getByRole("combobox", { name: "가입 화면 작업 상태" })
    await cell.click()
    await option("완료").hover()
    await page.keyboard.press("Escape")
    await focused(cell)
    assert.equal(await cell.innerText(), "진행 중")
    await cell.click()
    await option("완료").click()
    await visible(cell, "완료")
  },
  "range-calendar": async (demo) => {
    const day = (date) => demo.locator('[data-day="' + date + '"]')
    await day("2026-12-31").click()
    await visible(demo, "마지막 날짜를 선택해 주세요.")
    await button(demo, "다음 달").click()
    await day("2027-01-02").click()
    await visible(demo, "3일 선택")
    assert.equal(await day("2027-01-01").getAttribute("aria-pressed"), "true")
    await button(demo, "이전 달").click()
    assert.equal(await day("2026-12-31").getAttribute("aria-pressed"), "true")
  },
  "cell-color-picker": async (demo) => {
    const colors = demo.getByRole("button", { name: /레이블 색상/ })
    const first = await colors.first().getAttribute("aria-label")
    await colors.last().click()
    const hex = page.getByRole("textbox", { name: "HEX 색상" })
    await hex.fill("#123456")
    await hex.press("Tab")
    await page.keyboard.press("Escape")
    await focused(colors.last())
    assert.match(await colors.last().getAttribute("aria-label"), /#123456/)
    assert.equal(await colors.first().getAttribute("aria-label"), first)
  },
  "cell-slider": async (demo) => {
    const slider = demo.getByRole("slider", { name: "가이드 완성도" })
    await slider.press("End")
    await visible(demo, "100%")
    assert.equal(await slider.getAttribute("aria-valuenow"), "100")
    await slider.press("Home")
    await visible(demo, "0%")
  },
  "cell-switch": async (demo) => {
    const first = demo.getByRole("switch", { name: "프로젝트 소개 공개 상태" })
    const second = demo.getByRole("switch", { name: "디자인 원칙 공개 상태" })
    await second.press("Space")
    assert.equal(await second.getAttribute("aria-checked"), "true")
    await first.press("Space")
    assert.equal(await first.getAttribute("aria-checked"), "false")
    assert.equal(await second.getAttribute("aria-checked"), "true")
  },
  "pressable-feedback": async (demo) => {
    const send = button(demo, "보내기")
    await send.hover()
    const rect = await send.boundingBox()
    await page.mouse.down()
    await page.mouse.move(rect.x + rect.width / 2, rect.y - 20)
    await page.mouse.up()
    assert.ok(await send.isEnabled())
    assert.ok(await button(demo, "초기화").isDisabled())
    await send.click()
    await expectToast(demo, "메시지를 보냈어요.", "1건 보냈어요")
    await visible(demo, "1건")
  },
  "chart-tooltip": async (demo) => {
    const plot = demo.getByRole("group", { name: "평일 방문과 신청" })
    const tooltip = plot.getByRole("status")
    await plot.press("Home")
    await visible(tooltip, "41건")
    await visible(tooltip, "18건")
    await plot.press("ArrowRight")
    await visible(tooltip, "58건")
    await visible(tooltip, "26건")
    await plot.locator('svg rect[fill="transparent"]').last().hover()
    await visible(tooltip, "91건")
    await visible(tooltip, "52건")
  },
  "chat-loader": async (demo) => {
    await button(demo, "응답 시연").click()
    await visible(demo, "답변을 기다리고 있어요.")
    await button(demo, "응답 중지").click()
    await visible(demo, "질문을 받으면 답변을 준비해요.")
    await button(demo, "응답 시연").click()
    await visible(demo, "필요한 내용부터 정리했어요.")
  },
  sidebar: async (demo) => {
    const toggle = button(demo, "사이드바 토글")
    await toggle.click()
    await button(demo, "보관함").click()
    await visible(demo, "버튼 초안")
    await toggle.click()
    await button(demo, "보관함").waitFor({ state: "hidden" })
    await visible(demo, "버튼 초안")
    await toggle.click()
    assert.equal(
      await button(demo, "보관함").getAttribute("aria-current"),
      "page"
    )
  },
  "app-layout": async (demo) => {
    const menu = button(demo, "메뉴 접기 또는 펼치기")
    const content = demo.getByRole("heading", { name: "일정" })
    await button(demo, "일정").click()
    await visible(demo, "오늘 일정은 없어요.")
    const initial = await content.boundingBox()
    await menu.click()
    const expanded = await content.boundingBox()
    assert.ok(expanded.width > initial.width && expanded.x < initial.x)
    await menu.click()
    assert.equal((await content.boundingBox()).width, initial.width)
  },
  navbar: async (demo) => {
    await button(demo, "블로그").click()
    await visible(demo, "블로그 미리보기")
    await page.setViewportSize({ width: 390, height: 844 })
    await button(demo, "메뉴 열기").click()
    const dialog = page.getByRole("dialog")
    await button(dialog, "홈").click()
    await dialog.waitFor({ state: "hidden" })
    await visible(demo, "홈 미리보기")
    await page.setViewportSize({ width: 1440, height: 960 })
  },
  form: async (demo) => {
    const open = button(demo, "프로필 수정")
    const dialog = page.getByRole("dialog")
    const name = dialog.getByRole("textbox", { name: "이름" })
    const sharing = dialog.getByRole("checkbox", { name: "모두에게 공개" })
    await open.click()
    await name.fill("취소할 이름")
    await sharing.click()
    await button(dialog, "취소").click()
    await dialog.waitFor({ state: "hidden" })
    await visible(demo, "이승민 · 전체 공개")
    await open.click()
    await name.fill("초기화할 이름")
    await sharing.click()
    await button(dialog, "초기화").click()
    assert.equal(await name.inputValue(), "이승민")
    assert.equal(await sharing.getAttribute("aria-checked"), "true")
    await name.fill("홍길동")
    await sharing.click()
    await button(dialog, "저장").click()
    await visible(demo, "홍길동 · 나만 보기")
  },
}

try {
  const requested = process.argv.slice(2)
  const slugs = requested.length ? requested : Object.keys(examples)
  for (const slug of slugs) {
    assert.ok(Object.hasOwn(examples, slug), slug)
    const path = "/components/view/" + slug
    const response = await page.goto(new URL(path, site).href, {
      waitUntil: "load",
    })
    assert.equal(response.status(), 200, path)
    assert.equal(new URL(page.url()).pathname, path)
    const demo = page.locator(
      '[data-detail="true"][data-ui-demo="' + slug + '"]'
    )
    await demo.locator(".showcase-detail").waitFor()
    await demo
      .locator("[data-preview-loading]")
      .first()
      .waitFor({ state: "detached" })
    await page.locator('[data-gallery-ready="true"]').waitFor()
    await examples[slug](demo)
    const title = await page.locator("#component-heading").innerText()
    const back = page.getByRole("link", { name: /블록으로/ })
    const block = blockOwners.get(slug)
    assert.equal(await back.count(), block ? 1 : 0, slug)
    const group = block ? "구성 예제" : "다른 예제"
    const links = page.getByRole("navigation", { name: group, exact: true })
    const parent = block ? back : links.getByRole("link").first()
    const destination = await parent.getAttribute("href")
    if (block) assert.equal(destination, "/components/blocks/" + block, slug)
    else assert.ok(destination.startsWith("/components/view/"), slug)
    assert.notEqual(destination, path)
    await parent.click()
    await page.waitForURL(site + destination)
    const child = links.getByRole("link", { name: title, exact: true })
    await child.waitFor()
    assert.equal(await child.getAttribute("href"), path)
    await child.click()
    await page.waitForURL(site + path)
    await demo.waitFor()
    assert.deepEqual(errors, [])
    console.log("PASS", slug)
  }
} finally {
  await browser.close()
}
