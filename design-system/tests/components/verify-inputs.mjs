import assert from "node:assert/strict"
import fs from "node:fs"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

fs.mkdirSync(".omx/hero", { recursive: true })
const b = await launchBrowser(process.env.BROWSER_PATH)
const base =
  (process.env.COMPONENTS_URL || "http://127.0.0.1:3174/components") +
  "?component="
const p = await b.newPage({ viewport: { width: 1280, height: 900 } })
p.setDefaultTimeout(5000)
p.setDefaultNavigationTimeout(30000)
const pErrors = []
p.on("pageerror", (e) => pErrors.push(e.message))
const open = async (slug) => {
  await p.goto(base + slug, { waitUntil: "domcontentloaded" })
  const demo = p.locator('[data-ui-demo="' + slug + '"]')
  await demo.waitFor()
  await demo.locator("> :not([role=status])").first().waitFor()
  await p.waitForLoadState("networkidle")
  await p.waitForTimeout(500)
  return demo
}
const tests = {
  "number-field": async (d) => {
    await d.getByRole("button", { name: "예산 늘리기" }).click()
    assert.equal(await d.getByRole("spinbutton").inputValue(), "10000")
  },
  slider: async (d) => {
    const slider = d.getByRole("slider", { name: "최소 밝기" })
    await slider.press("ArrowRight")
    assert.equal(await slider.getAttribute("aria-valuenow"), "21")
  },
  "radio-group": async (d) => {
    await d
      .getByRole("radio", { name: "일반 배송" })
      .press("ArrowRight", { delay: 100 })
    await d.getByRole("radio", { name: "빠른 배송", checked: true }).waitFor()
    assert.equal(
      await d
        .getByRole("radio", { name: "빠른 배송" })
        .getAttribute("aria-checked"),
      "true"
    )
  },
  calendar: async (d) => {
    await d.getByRole("button", { name: "다음 달" }).click()
    assert.match(await d.locator("[aria-live=polite]").textContent(), /2027/)
    await d.locator('[data-day="2027-01-01"]').press("ArrowRight")
    await p.waitForTimeout(80)
    assert.equal(
      await p.evaluate(() => document.activeElement?.getAttribute("data-day")),
      "2027-01-02"
    )
  },
  "date-range-picker": async (d) => {
    await d.getByRole("button", { name: "기간 선택" }).click()
    const calendar = p.locator("[data-slot=calendar]:visible")
    const dates = calendar.locator("[data-day]")
    const initial = await dates.nth(14).getAttribute("data-day")
    await dates.nth(14).click()
    await dates.nth(16).click()
    await calendar.waitFor({ state: "hidden" })
    assert.match(
      await d.getByRole("button").textContent(),
      new RegExp(initial.replaceAll("-", "\\."))
    )
  },
  "color-field": async (d) => {
    const input = d.getByRole("textbox", { name: "HEX 색상" })
    await input.fill("#123456789")
    assert.equal(await input.inputValue(), "#123456789")
    assert.equal(await input.getAttribute("aria-invalid"), "true")
    await input.fill("#bf408")
    assert.equal(await input.getAttribute("aria-invalid"), "true")
    await input.fill("#bf408080")
    assert.equal(await input.getAttribute("aria-invalid"), "false")
    await input.blur()
    assert.equal(await input.inputValue(), "#bf408080")
  },
  "color-swatch-picker": async (d) => {
    const swatch = d.getByRole("radio", { name: "초록" })
    await swatch.check()
    assert.equal(await swatch.isChecked(), true)
    assert.equal(await d.locator("[data-slot=swatch-check]").count(), 1)
    assert.equal(
      await swatch.locator("..").locator("[data-slot=swatch-check]").count(),
      1
    )
    assert.equal(
      await d
        .locator("[data-preview-color]")
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgb(41, 150, 102)"
    )
    const preview = d.getByRole("button", { name: "미리보기" })
    await preview.press("Enter")
    const sample = p.getByRole("dialog", { name: "색 조합 미리보기" })
    assert.match(await sample.innerText(), /#299666/)
    await p.keyboard.press("Escape")
    await preview.and(p.locator(":focus")).waitFor()
  },
  "combo-box": async (d) => {
    const input = d.getByRole("combobox")
    await input.fill("개")
    await p.getByRole("option", { name: "개발" }).waitFor()
    await input.press("ArrowDown")
    await input.evaluate((el) =>
      el.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          isComposing: true,
          bubbles: true,
        })
      )
    )
    assert.equal(await input.inputValue(), "개")
    await input.press("Enter")
    assert.equal(await input.getAttribute("placeholder"), "개발")
  },
  autocomplete: async (d) => {
    await d.getByRole("button", { name: "담당 영역" }).click()
    const input = p.getByRole("combobox", { name: "담당 영역 검색" })
    await input.fill("기획")
    await p.getByRole("option", { name: "기획" }).click()
    assert.match(await d.textContent(), /기획, 디자인/)
  },
  "input-otp": async (d) => {
    const input = d.getByRole("textbox", { name: "6자리 인증 코드" })
    await input.fill("1a23")
    assert.equal(await input.inputValue(), "123")
    const otp = d.locator("[data-slot=input-otp]")
    const slots = otp.locator("[data-slot=input-otp-slot]")
    const active = () =>
      slots.evaluateAll((nodes) =>
        nodes.findIndex((el) => el.dataset.active === "true")
      )
    assert.equal(
      await otp.evaluate((el) => getComputedStyle(el).boxShadow),
      "none"
    )
    assert.equal(await active(), 3)
    await input.fill("123456")
    assert.equal(await active(), 5)
    await input.press("Home")
    await input.press("ArrowRight")
    assert.equal(await active(), 1)
    const slot = await slots.nth(3).boundingBox()
    await p.mouse.click(slot.x + slot.width / 2, slot.y + slot.height / 2)
    assert.equal(await active(), 3)
    await input.blur()
    assert.equal(await active(), -1)
  },
  "rich-text-editor": async (d) => {
    const editor = d.getByRole("textbox")
    await editor.fill("hello")
    await editor.press("Control+a")
    if (await editor.locator("b,strong").count()) {
      await d.getByRole("button", { name: "굵게" }).click()
      assert.equal(await editor.locator("b,strong").count(), 0)
    }
    await d.getByRole("button", { name: "굵게" }).click()
    assert.equal(await editor.locator("b,strong").textContent(), "hello")
    await d.getByRole("button", { name: "Markdown" }).click()
    assert.equal(await d.locator("pre").textContent(), "**hello**")
    await d.getByRole("button", { name: "Markdown" }).click()
    await editor.press("Control+a")
    await editor.evaluate((el) => {
      const transfer = new DataTransfer()
      const markup = "<img src=x onerror=alert(1)>"
      transfer.setData("text/html", markup)
      transfer.setData("text/plain", markup)
      el.dispatchEvent(
        new ClipboardEvent("paste", {
          clipboardData: transfer,
          bubbles: true,
          cancelable: true,
        })
      )
    })
    assert.equal(await editor.locator("img").count(), 0)
    assert.match(await editor.textContent(), /<img src=x/)
    await editor.press("Control+a")
    await d.getByRole("button", { name: "제목", exact: true }).click()
    assert.equal(await editor.locator("h2").count(), 1)
    await d.getByRole("button", { name: "실행 취소", exact: true }).click()
    assert.equal(await editor.locator("h2").count(), 0)
  },
  "drop-zone": async (d) => {
    await d.locator("input").setInputFiles({
      name: "bad.exe",
      mimeType: "application/octet-stream",
      buffer: Buffer.from("x"),
    })
    assert.match(await d.getByRole("status").textContent(), /형식/)
    await d.locator("input").setInputFiles({
      name: "okay.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("x"),
    })
    assert.equal(await d.getByRole("status").textContent(), "okay.pdf")
  },
  form: async (d) => {
    const trigger = d.getByRole("button", { name: "프로필 수정" })
    await trigger.click()
    const dialog = p.getByRole("dialog")
    const name = dialog.getByRole("textbox", { name: "이름" })
    await name.fill("테스트")
    await dialog.getByRole("checkbox").click()
    await dialog.getByRole("button", { name: "초기화" }).click()
    assert.equal(await name.inputValue(), "이승민")
    assert.equal(
      await dialog.getByRole("checkbox").getAttribute("aria-checked"),
      "true"
    )
    await name.fill("홍 길동")
    await dialog.getByRole("checkbox").click()
    await dialog.getByRole("button", { name: "저장" }).click()
    await dialog.waitFor({ state: "hidden" })
    assert.equal(await d.locator("output").textContent(), "홍 길동 · 나만 보기")
    assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  },
  "tag-group": async (d) => {
    await d.getByRole("button", { name: "디자인 제거" }).click()
    assert.equal(await d.getByText("디자인", { exact: true }).count(), 0)
    await p.waitForTimeout(80)
    assert.equal(
      await p.evaluate(() => document.activeElement.getAttribute("aria-label")),
      "문서 제거"
    )
  },
}

Object.assign(tests, {
  input: async (d) => {
    const input = d.getByRole("textbox", { name: "이름" })
    await input.fill("김지연")
    assert.equal(await input.inputValue(), "김지연")
    await d.getByRole("checkbox", { name: "읽기 전용" }).check()
    assert.equal(await input.getAttribute("readonly"), "")
    assert.equal(await input.inputValue(), "김지연")
  },
  checkbox: async (d) => {
    const mixed = d.getByRole("checkbox", {
      name: /모두 완료로 표시|전체 해제/,
    })
    assert.equal(await d.getByText("모두 완료로 표시").count(), 1)
    const progress = d.getByRole("progressbar", { name: "출시 준비 진행률" })
    assert.equal(await progress.getAttribute("aria-valuenow"), "1")
    const parent = await mixed.boundingBox()
    const line = await d
      .locator("fieldset > div:has([role=checkbox])")
      .evaluate(
        (el) =>
          el.getBoundingClientRect().x +
          parseFloat(getComputedStyle(el).borderLeftWidth) / 2
      )
    assert.ok(Math.abs(parent.x + parent.width / 2 - line) <= 0.5)
    assert.equal(await mixed.getAttribute("aria-checked"), "mixed")
    await mixed.press("Space")
    assert.equal(await mixed.getAttribute("aria-checked"), "true")
    assert.equal(await progress.getAttribute("aria-valuenow"), "3")
    assert.equal(await d.getByText("전체 해제").count(), 1)
    await mixed.press("Space")
    assert.equal(await mixed.getAttribute("aria-checked"), "false")
    assert.equal(await progress.getAttribute("aria-valuenow"), "0")
    assert.equal(await d.getByText("모두 완료로 표시").count(), 1)
  },
  switch: async (d) => {
    const toggle = d.getByRole("switch", { name: "이메일 요약" })
    await toggle.press("Space")
    assert.equal(await toggle.getAttribute("aria-checked"), "true")
  },
  select: async (d) => {
    const trigger = d.getByRole("combobox", { name: "알림 주기" })
    await trigger.click()
    await p.getByRole("option", { name: "매월" }).click()
    assert.match(await trigger.textContent(), /매월/)
    assert.equal(
      await p.evaluate(() => document.activeElement.dataset.slot),
      "select-trigger"
    )
  },
  "checkbox-group": async (d) => {
    await d.getByRole("checkbox", { name: "앱 알림" }).click()
    assert.match(await d.textContent(), /2개 채널/)
  },
  description: async (d) => {
    const i = d.getByRole("textbox", { name: "프로젝트 이름" })
    assert.equal(
      await i.evaluate(
        (el) =>
          document.getElementById(el.getAttribute("aria-describedby"))
            ?.textContent
      ),
      "팀원이 프로젝트를 찾을 때 이 이름을 봐요."
    )
  },
  "error-message": async (d) => {
    const i = d.getByRole("textbox", { name: "이메일" })
    assert.equal(await i.getAttribute("aria-invalid"), "true")
    assert.equal(
      await i.getAttribute("aria-describedby"),
      (await i.getAttribute("id")) + "-error"
    )
    await i.fill("team@example.com")
    await d.getByRole("button", { name: "다시 확인" }).click()
    await expectToast(d, "이메일 주소를 확인했어요.")
  },
  "field-error": async (d) => {
    const i = d.getByRole("textbox", { name: "사용자 이름" })
    assert.equal(await i.getAttribute("aria-invalid"), "true")
    const error = await i.getAttribute("aria-describedby")
    assert.ok(error)
    assert.equal(
      await i.evaluate(
        (el) =>
          document.getElementById(el.getAttribute("aria-describedby"))
            ?.textContent
      ),
      "세 글자 이상 입력해 주세요."
    )
    await i.fill("수현".normalize("NFD"))
    assert.equal(await i.getAttribute("aria-invalid"), "true")
    await i.fill("이수현")
    assert.equal(await i.getAttribute("aria-invalid"), "false")
    await i.fill("abcd")
    assert.equal(await i.getAttribute("aria-invalid"), "false")
    assert.equal(await i.getAttribute("aria-describedby"), null)
    assert.equal(await d.locator('[id="' + error + '"]').count(), 0)
  },
  fieldset: async (d) => {
    const group = d.getByRole("group", { name: "알림 채널" })
    assert.equal(
      await group.getByRole("checkbox", { name: "앱 알림" }).isEnabled(),
      true
    )
    await d.getByRole("switch", { name: "알림 받기" }).click()
    assert.equal(
      await group.getByRole("checkbox", { name: "앱 알림" }).isDisabled(),
      true
    )
  },
  "input-group": async (d) => {
    const input = d.getByRole("textbox", { name: "주소 경로" })
    await input.fill("회의")
    assert.equal(await input.inputValue(), "회의")
    assert.equal(
      await d.locator("[data-slot=input-group-addon] svg").count(),
      1
    )
  },
  label: async (d) => {
    const label = d.locator("label[for]")
    const input = d.getByRole("textbox")
    assert.equal(
      await label.getAttribute("for"),
      await input.getAttribute("id")
    )
    await label.click()
    assert.equal(
      await input.evaluate((el) => el === document.activeElement),
      true
    )
    assert.equal(await d.getByRole("textbox").getAttribute("required"), "")
  },
  "search-field": async (d) => {
    const input = d.getByRole("searchbox", { name: "작업 검색" })
    await input.fill("가나다")
    await d.getByRole("button", { name: "검색어 지우기" }).click()
    assert.equal(await input.inputValue(), "")
    assert.equal(
      await input.evaluate((e) => e === document.activeElement),
      true
    )
  },
  "text-area": async (d) => {
    const input = d.getByRole("textbox", { name: "짧은 소개" })
    await input.fill("첫 줄\n둘째 줄")
    assert.equal(await input.inputValue(), "첫 줄\n둘째 줄")
  },
  "text-field": async (d) => {
    const i = d.getByRole("textbox", { name: "이메일" })
    await i.fill("정우")
    assert.equal(await i.inputValue(), "정우")
    const help = await i.getAttribute("aria-describedby")
    assert.equal(help, (await i.getAttribute("id")) + "-note")
    assert.equal(
      await d.locator('[id="' + help + '"]').textContent(),
      "초대장을 이 주소로 보내요."
    )
  },
  "date-picker": async (d) => {
    await d.locator("input[data-slot=input]").fill("2028-02-29")
    await d.getByRole("button", { name: "달력 열기" }).click()
    assert.equal(
      await p
        .locator('[data-slot=calendar] [data-day="2028-02-29"]')
        .getAttribute("aria-pressed"),
      "true"
    )
    assert.equal(
      await p.locator('[data-day="2028-02-28"]').getAttribute("aria-disabled"),
      "true"
    )
    await p.keyboard.press("Escape")
    await p
      .locator("[data-slot=popover-content]")
      .waitFor({ state: "detached" })
    await d.locator("input[data-slot=input]").fill("2026-12-29")
    await d.getByRole("button", { name: "달력 열기" }).click()
    await p.locator('[data-day="2026-12-28"]').click()
    assert.equal(
      await d.locator("input[data-slot=input]").inputValue(),
      "2026-12-28"
    )
  },
  "range-calendar": async (d) => {
    await d.locator('[data-day="2026-12-24"]').click()
    await d.locator('[data-day="2026-12-27"]').click()
    assert.equal(
      await d.locator('[data-day="2026-12-25"]').getAttribute("aria-pressed"),
      "true"
    )
  },
  "color-area": async (d) => {
    const i = d.getByLabel("채도", { exact: true })
    await i.fill("20")
    assert.equal(await i.inputValue(), "20")
    assert.equal(await d.getByLabel("밝기", { exact: true }).inputValue(), "92")
    const plane = d.getByRole("group", { name: /색상 영역/ })
    await plane.press("Shift+ArrowRight")
    await plane.press("ArrowDown")
    assert.equal(await i.inputValue(), "30")
    assert.equal(await d.getByLabel("밝기", { exact: true }).inputValue(), "91")
    // Repeated drags start from the same point; a text selection must not steal the second one.
    await plane.scrollIntoViewIfNeeded()
    const box = await plane.boundingBox()
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await p.mouse.down()
      await p.mouse.move(
        box.x + x * box.width + (x ? 4 : -4),
        box.y + y * box.height + (y ? 4 : -4),
        { steps: 2 }
      )
      await p.mouse.up()
      await plane.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          )
      )
      assert.equal(await i.inputValue(), String(x * 100))
      assert.equal(
        await d.getByLabel("밝기", { exact: true }).inputValue(),
        String(100 - y * 100)
      )
    }
  },
  "color-slider": async (d) => {
    const i = d.getByRole("slider", { name: "색상" })
    await i.press("Home")
    await i.press("ArrowRight")
    assert.equal(await i.getAttribute("aria-valuetext"), "1도")
    const alpha = d.getByRole("slider", { name: "불투명도", exact: true })
    assert.equal(await alpha.getAttribute("aria-valuetext"), "100%")
    await alpha.press("ArrowLeft")
    assert.equal(await alpha.getAttribute("aria-valuetext"), "99%")
    assert.equal(await i.getAttribute("aria-valuetext"), "1도")
  },
  "color-picker": async (d) => {
    const trigger = d.locator("button")
    const before = await trigger.textContent()
    await trigger.click()
    const hex = p.getByRole("textbox", { name: "HEX 색상" })
    await hex.fill("#99000080")
    await hex.blur()
    assert.equal(await hex.inputValue(), "#99000080")
    await p.keyboard.press("Escape")
    await hex.waitFor({ state: "hidden" })
    assert.equal(await trigger.textContent(), before)
    await trigger.click()
    assert.equal((await hex.inputValue()).toUpperCase(), before.trim())
    await hex.fill("#99000080")
    assert.deepEqual(
      await p.locator("[data-slot=color-comparison]").allTextContents(),
      [before.trim(), "#99000080"]
    )
    await p
      .getByRole("dialog", { name: "색상 선택" })
      .getByRole("button", { name: "적용" })
      .click()
    await hex.waitFor({ state: "hidden" })
    assert.match(await d.locator("button").textContent(), /#99000080/)
    const dialog = p.getByRole("dialog", { name: "색상 선택" })
    const apply = dialog.getByRole("button", { name: "적용" })
    const hue = dialog.getByRole("slider", { name: "색상" })
    await trigger.click()
    await hex.fill("#000000")
    await apply.click()
    await dialog.waitFor({ state: "detached" })
    await trigger.click()
    await hue.press("ArrowRight")
    await apply.click()
    await dialog.waitFor({ state: "detached" })
    await trigger.click()
    assert.equal(await hue.inputValue(), "1")
    await dialog.getByRole("button", { name: "취소" }).click()
    await trigger.and(p.locator(":focus")).waitFor()
  },
  "color-swatch": async (d) => {
    assert.equal(await d.getByRole("img", { name: "반투명 파랑" }).count(), 1)
    assert.match(await d.textContent(), /#076CEA99/)
    assert.equal(await d.getByRole("img", { name: "반투명 흰색" }).count(), 1)
    assert.match(await d.textContent(), /#FFFFFF99/)
  },
  "list-box": async (d) => {
    const list = d.getByRole("listbox")
    await list.press("Home")
    await list.press("Enter")
    assert.equal(
      await d
        .getByRole("option", { name: "기획" })
        .getAttribute("aria-selected"),
      "true"
    )
    assert.equal(
      await d
        .getByRole("option", { name: "디자인" })
        .getAttribute("aria-selected"),
      "true"
    )
  },
  "cell-color-picker": async (d) => {
    const colors = d.getByRole("button", { name: /레이블 색상/ })
    assert.equal(await colors.count(), 2)
    const first = await colors.first().getAttribute("aria-label")
    await colors.last().click()
    const hex = p.getByRole("textbox", { name: "HEX 색상" })
    await hex.waitFor()
    await hex.fill("#123456")
    await hex.press("Tab")
    await p.keyboard.press("Escape")
    await colors.last().and(p.locator(":focus")).waitFor()
    assert.match(await colors.last().getAttribute("aria-label"), /#123456/)
    assert.equal(await colors.first().getAttribute("aria-label"), first)
  },
  "cell-select": async (d) => {
    const trigger = d.getByRole("combobox", { name: "작업 상태" })
    await trigger.click()
    await p.getByRole("option", { name: "완료", exact: true }).click()
    assert.match(await trigger.textContent(), /완료/)
  },
  "cell-slider": async (d) => {
    const slider = d.getByRole("slider", { name: "완성도" })
    await slider.press("End")
    assert.equal(await slider.getAttribute("aria-valuenow"), "100")
    assert.match(await d.locator("output").textContent(), /100%/)
  },
  "cell-switch": async (d) => {
    const toggle = d.getByRole("switch", { name: "프로젝트 소개 공개 상태" })
    const second = d.getByRole("switch", { name: "디자인 원칙 공개 상태" })
    await second.press("Space")
    assert.equal(await second.getAttribute("aria-checked"), "true")
    assert.equal(await toggle.getAttribute("aria-checked"), "true")
    await toggle.press("Space")
    assert.equal(await toggle.getAttribute("aria-checked"), "false")
  },
  "checkbox-button-group": async (d) => {
    const box = d.getByRole("checkbox", { name: "금" })
    await box.press("Space")
    assert.equal(await box.getAttribute("aria-checked"), "true")
  },
  "radio-button-group": async (d) => {
    await d
      .getByRole("radio", { name: "월간" })
      .press("ArrowRight", { delay: 100 })
    await d.getByRole("radio", { name: "연간", checked: true }).waitFor()
    assert.equal(
      await d.getByRole("radio", { name: "연간" }).getAttribute("aria-checked"),
      "true"
    )
  },
  "inline-select": async (d) => {
    const trigger = d.getByRole("combobox", { name: "요일" })
    await trigger.click()
    await p.getByRole("option", { name: "금요일" }).click()
    assert.match(await trigger.textContent(), /금요일/)
  },
  "native-select": async (d) => {
    const sel = d.getByRole("combobox", { name: "배포 환경" })
    await sel.selectOption("production")
    assert.equal(await sel.inputValue(), "production")
  },
  "number-stepper": async (d) => {
    const spin = d.getByRole("spinbutton")
    assert.equal(await spin.inputValue(), "9")
    await d.getByRole("button", { name: /늘리기/ }).click()
    assert.equal(await spin.inputValue(), "10")
    await d.getByRole("button", { name: /줄이기/ }).click()
    assert.equal(await spin.inputValue(), "9")
    const button = d.getByRole("button", { name: /늘리기/ })
    await button.hover()
    await p.mouse.down()
    await p.waitForTimeout(630)
    await p.mouse.up()
    const value = Number(await spin.inputValue())
    assert.ok(value > 10 && value < 99)
    await p.waitForTimeout(270)
    assert.equal(Number(await spin.inputValue()), value)
  },
})
let failed = 0
const subset = process.argv.slice(2)
for (const [slug, test] of Object.entries(tests)) {
  if (subset.length && !subset.includes(slug)) continue
  try {
    await test(await open(slug))
    console.log("passed", slug)
    if (
      ["calendar", "color-field", "combo-box", "rich-text-editor"].includes(
        slug
      )
    )
      await p.screenshot({ path: ".omx/hero/local-" + slug + ".png" })
  } catch (e) {
    console.log("failed", slug, e.message.slice(0, 250))
    failed++
  }
}
for (const timezoneId of [
  "Asia/Seoul",
  "America/Los_Angeles",
  "Pacific/Auckland",
]) {
  if (
    subset.length &&
    !subset.some((s) => s === "date-field" || s === "time-field")
  )
    continue
  const time = await b.newPage({
    timezoneId,
    locale: timezoneId === "America/Los_Angeles" ? "en-US" : "ko-KR",
  })
  time.setDefaultTimeout(5000)
  time.setDefaultNavigationTimeout(30000)
  try {
    await time.goto(base + "date-field", { waitUntil: "networkidle" })
    const date = time.locator("[data-ui-demo=date-field] input")
    assert.equal(await date.inputValue(), "2026-12-23")
    await date.fill("2028-02-29")
    assert.equal(await date.inputValue(), "2028-02-29")
    await time.goto(base + "time-field", { waitUntil: "networkidle" })
    const clock = time.locator("[data-ui-demo=time-field] input")
    assert.equal(await clock.inputValue(), "09:30")
    await clock.fill("23:59")
    assert.equal(await clock.inputValue(), "23:59")
    const field = time.locator("[data-ui-demo=time-field]")
    await clock.fill("18:45")
    await field.getByRole("button", { name: "적용", exact: true }).click()
    const notice = time
      .locator("[data-sonner-toast]")
      .filter({ hasText: "18:45에 알려드려요." })
    await notice.waitFor()
    await field.getByRole("button", { name: "초기화", exact: true }).click()
    assert.equal(await clock.inputValue(), "09:30")
    await notice.waitFor({ state: "hidden" })
    console.log("passed date-field time-field", timezoneId)
  } catch (e) {
    console.log("timezone failed", timezoneId, e.message.slice(0, 240))
    failed++
  } finally {
    await time.close()
  }
}
console.log("page errors", pErrors)
await b.close()
process.exitCode = failed || pErrors.length ? 1 : 0
