import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const browser = await launchBrowser()
const width = Number(process.argv[2] ?? 390)
const touch = width < 600
const page = await browser.newPage({
  viewport: { width, height: touch ? 844 : 900 },
  colorScheme: process.argv[3] ?? "light",
  isMobile: touch,
  hasTouch: touch,
  reducedMotion: "reduce",
})
page.setDefaultTimeout(10000)
const activate = (locator) => (touch ? locator.tap() : locator.click())
const button = (scope, name) => scope.getByRole("button", { name, exact: true })
const focus = (locator) => locator.and(page.locator(":focus")).waitFor()
const demo = page.locator(".showcase-detail")
const open = async (path) => {
  await page.goto(site + "/components/" + path, {
    waitUntil: "domcontentloaded",
  })
  await page.locator("[data-gallery-ready=true]").waitFor()
  await demo.waitFor()
  await demo
    .locator("[data-preview-loading]")
    .first()
    .waitFor({ state: "detached" })
}
try {
  await open("view/typography")
  await demo.getByRole("heading", { name: "저장 버튼의 변화" }).waitFor()
  console.log("PASS V14")
  if (width <= 480) {
    await open("view/table")
    await activate(button(demo, "기간 선택"))
    const fields = page.getByPlaceholder("YYYY-MM-DD")
    await fields.first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    const widths = await fields.evaluateAll((inputs) =>
      inputs.map((input) => {
        const style = getComputedStyle(input)
        const ctx = document.createElement("canvas").getContext("2d")
        ctx.font = [style.fontWeight, style.fontSize, style.fontFamily].join(
          " "
        )
        const available =
          input.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight)
        return { available, text: ctx.measureText(input.placeholder).width }
      })
    )
    assert.equal(widths.length, 2)
    for (const { available, text } of widths) assert.ok(available >= text)
    console.log("PASS V15", widths)
  }

  await open("view/checkbox-button-group")
  const title = page.locator("#component-heading")
  assert.equal(await title.textContent(), "CheckboxButtonGroup")
  await title
    .and(
      page.getByRole("heading", { name: "CheckboxButtonGroup", exact: true })
    )
    .waitFor()
  const lines = await title.evaluate((el) => {
    const range = new Range(),
      lines = new Map()
    for (const n of el.childNodes)
      if (n.nodeType === 3)
        for (let i = 0; i < n.length; i++) {
          range.setStart(n, i)
          range.setEnd(n, i + 1)
          const y = range.getBoundingClientRect().y
          lines.set(y, (lines.get(y) ?? "") + n.data[i])
        }
    return [...lines.values()]
  })
  assert.ok(
    lines.every((line) => line.length > 1),
    lines.join("/")
  )
  console.log("PASS V16", lines)
  await open("view/sidebar")
  await activate(button(demo, "사이드바 토글"))
  await page.waitForTimeout(420)
  for (const name of ["보관함", "내 문서"]) {
    await activate(button(page, name))
    assert.equal(
      await page
        .locator("[data-sidebar=menu-sub-button][aria-current=page]")
        .count(),
      1
    )
    assert.equal(await button(page, name).getAttribute("aria-current"), "page")
    assert.notEqual(
      await page
        .locator("[data-sidebar=menu-button][aria-label=컴포넌트]")
        .getAttribute("data-active"),
      "true"
    )
  }
  console.log("PASS V17")
  await open("middle-truncation")
  for (const ending of ["01.pdf", "02.pdf"]) {
    await activate(
      demo.getByRole("button", { name: new RegExp(ending + " 전체 이름 보기") })
    )
    const suffix = page
      .getByRole("dialog", { name: "전체 파일 이름" })
      .getByText(ending, { exact: true })
    await suffix.waitFor()
    assert.equal(await suffix.evaluate((el) => el.getClientRects().length), 1)
    await page.keyboard.press("Escape")
    await suffix.waitFor({ state: "hidden" })
  }
  console.log("PASS V28")
  await open("blocks/section-nav")
  const rail = demo.locator("[data-slot=lab-bottom-tab]")
  if (touch) {
    for (const label of ["개요", "문서", "알림"]) {
      const text = rail
        .locator("[data-slot=lab-bottom-icon]")
        .getByText(label, { exact: true })
      await text.waitFor()
      const row = await text.evaluate((el) => {
        const a = el.parentElement.getBoundingClientRect(),
          b = el.closest("button").getBoundingClientRect()
        return a.left >= b.left && a.right <= b.right
      })
      assert.ok(row, label)
    }
    await activate(rail.getByRole("button", { name: /알림/ }))
    await rail
      .locator("[aria-current=page]")
      .getByText("알림", { exact: true })
      .waitFor()
  }
  console.log("PASS V30")
  await open("blocks/address")
  const manual = button(demo, "주소 직접 입력")
  await manual.press("Enter")
  await focus(demo.locator("[name=postal]"))
  await activate(button(demo, "주소 검색으로 돌아가기"))
  await manual.waitFor()
  console.log("PASS V31")
  await open("view/sheet")
  await activate(button(demo, "장소 둘러보기"))
  const dialog = page.getByRole("dialog", { name: "근처 장소" })
  await activate(dialog.getByRole("button", { name: /망원 한강공원/ }).first())
  await activate(button(dialog, "망원 한강공원 선택"))
  await demo.getByText("망원 한강공원 근처").waitFor()
  await demo
    .locator("svg.lucide-map-pin + span")
    .getByText("02", { exact: true })
    .waitFor()
  console.log("PASS S04")
  await open("blocks/contacts")
  const add = button(demo, "이메일 추가")
  const list = demo.getByRole("list", { name: "연락처 목록" })
  const before = await list.innerText()
  await activate(add)
  await demo
    .getByRole("textbox", { name: "새 이메일" })
    .fill("new.profile@example.com")
  assert.equal(await demo.getByRole("button", { name: /취소/ }).count(), 1)
  await activate(button(demo, "취소"))
  await focus(add)
  assert.equal(await list.innerText(), before)
  await activate(add)
  assert.equal(
    await demo.getByRole("textbox", { name: "새 이메일" }).inputValue(),
    ""
  )
  console.log("PASS S14")
  await open("?component=scenario-preferences")
  await activate(demo.getByRole("button", { name: /알림 설정/ }))
  const drawer = page.getByRole("dialog", { name: "알림 설정" })
  await drawer.waitFor()
  const box = await drawer.boundingBox()
  assert.ok(box.width <= 448 && box.width >= Math.min(width, 448) - 1)
  await activate(button(drawer, "저장"))
  await drawer.waitFor({ state: "hidden" })
  console.log("PASS S23", box.width)
} finally {
  await browser.close()
}
