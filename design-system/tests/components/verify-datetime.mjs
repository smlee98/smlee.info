import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const dir = ".omx/datetime"
await fs.mkdir(dir, { recursive: true })
try {
  for (const dark of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: dark ? 320 : 1440, height: 900 },
      colorScheme: dark ? "dark" : "light",
      reducedMotion: dark ? "reduce" : "no-preference",
      hasTouch: dark,
    })
    await page.addInitScript(
      (theme) => (localStorage.theme = theme),
      dark ? "dark" : "light"
    )
    const errors = []
    page.on("pageerror", (e) => errors.push(String(e)))
    const open = async (slug, role = "textbox") => {
      await page.goto(
        (process.env.SITE_URL ?? "http://127.0.0.1:3174") +
          "/components?component=" +
          slug
      )
      const demo = page.locator('[data-ui-demo="' + slug + '"]')
      await demo.getByRole(role).first().waitFor()
      assert.equal(
        await demo.locator('input:is([type="date"],[type="time"])').count(),
        0
      )
      return demo
    }
    const date = await open("date-field")
    const input = date.getByRole("textbox")
    await input.fill("2027-02-29")
    await input.blur()
    assert.equal(await input.getAttribute("aria-invalid"), "true")
    await input.fill("2028-02-29")
    const calendar = date.getByRole("button", { name: "달력 열기" })
    await calendar.press("Enter")
    const leap = page.locator('[data-day="2028-02-29"]')
    await leap.waitFor()
    assert.equal(await leap.getAttribute("aria-pressed"), "true")
    await page
      .locator('[data-slot="popover-content"]')
      .screenshot({ path: dir + "/calendar-" + dark + ".png" })
    await leap.press("ArrowRight")
    await page.locator('[data-day="2028-03-01"]:focus').waitFor()
    await page.keyboard.press("Enter")
    await calendar.and(page.locator(":focus")).waitFor()
    assert.equal(await input.inputValue(), "2028-03-01")
    await calendar.click()
    await page.keyboard.press("Escape")
    await calendar.and(page.locator(":focus")).waitFor()

    const range = await open("date-range-picker", "button")
    await range.getByRole("button", { name: "기간 선택" }).press("Enter")
    const rangePanel = page.getByRole("dialog", { name: "기간 선택" })
    await rangePanel.locator("[data-day]:focus").waitFor()
    const start = rangePanel.getByRole("textbox", { name: "시작일" })
    const end = rangePanel.getByRole("textbox", { name: "종료일" })
    await start.fill("2030-04-08")
    await end.fill("2030-04-06")
    await end.blur()
    assert.equal(await end.getAttribute("aria-invalid"), "true")
    await end.fill("2030-04-10")
    assert.equal(await end.getAttribute("aria-invalid"), null)
    assert.deepEqual(
      await rangePanel
        .locator("[data-day][aria-pressed=true]")
        .evaluateAll((days) => days.map((day) => day.dataset.day)),
      ["2030-04-08", "2030-04-09", "2030-04-10"]
    )
    const { bands, focusBg, action } = await rangePanel.evaluate((panel) => ({
      bands: [...panel.querySelectorAll("[data-range-band]")].map((element) => {
        const { left, right } = element.getBoundingClientRect()
        return { left, right }
      }),
      focusBg: getComputedStyle(panel.querySelector('[data-day="2030-04-08"]'))
        .backgroundColor,
      action: getComputedStyle(panel).getPropertyValue("--ui-solid").trim(),
    }))
    for (let i = 1; i < bands.length; i++)
      assert.ok(Math.abs(bands[i - 1].right - bands[i].left) < 0.5)
    assert.equal(
      focusBg,
      dark ? "rgb(86, 173, 255)" : "rgb(6, 102, 207)",
      action
    )
    await rangePanel.screenshot({ path: dir + "/range-" + dark + ".png" })
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      dark ? 320 : 1440
    )
    await page.keyboard.press("Escape")
    await range
      .getByRole("button", { name: "2030.04.08 – 2030.04.10" })
      .and(page.locator(":focus"))
      .waitFor()

    const time = await open("time-field")
    const clock = time.getByRole("textbox")
    await clock.press("ArrowUp")
    assert.equal(await clock.inputValue(), "09:31")
    await clock.press("ArrowDown")
    assert.equal(await clock.inputValue(), "09:30")
    await clock.fill("23:30")
    await time.getByRole("button", { name: "적용", exact: true }).click()
    await time.getByText("선택할 수 있는 범위를 확인해 주세요.").waitFor()
    assert.equal(await clock.evaluate((e) => e.checkValidity()), false)
    const toggle = time.getByRole("button", { name: "시간 선택 열기" })
    await toggle.press("Enter")
    const panel = page.getByRole("dialog", { name: "시간 선택" })
    assert.ok(await panel.getByRole("button", { name: "적용" }).isEnabled())
    await panel.screenshot({ path: dir + "/clock-" + dark + ".png" })
    await panel
      .getByRole("combobox", { name: "시", exact: true })
      .press("Enter")
    assert.equal(
      await page
        .getByRole("option", { name: "23시", exact: true })
        .getAttribute("aria-disabled"),
      "true"
    )
    await page.getByRole("option", { name: "13시", exact: true }).click()
    await panel
      .getByRole("combobox", { name: "분", exact: true })
      .press("Enter")
    await page.getByRole("option", { name: "15분", exact: true }).click()
    await panel
      .getByRole("button", { name: "적용", exact: true })
      .press("Enter")
    await toggle.and(page.locator(":focus")).waitFor()
    assert.equal(await clock.inputValue(), "13:15")
    await time.getByRole("button", { name: "적용", exact: true }).click()
    await expectToast(time, "13:15에 알려드려요.")
    await time.getByRole("button", { name: "초기화", exact: true }).click()
    assert.equal(await clock.inputValue(), "09:30")
    assert.equal(await clock.evaluate((e) => e.checkValidity()), true)
    for (const bad of ["22:01", "07:59", ""]) {
      await clock.fill(bad)
      await clock.press("Enter")
      assert.equal(await clock.evaluate((node) => node.validity.valid), false)
      await time.getByRole("button", { name: "초기화" }).click()
      await page.waitForFunction(() => {
        const input = document.querySelector('input[name="reminder"]')
        return input.value === "09:30" && input.validity.valid
      })
      assert.equal(
        await page
          .locator("[data-sonner-toast]")
          .getByText("09:30에 알려드려요.")
          .count(),
        0
      )
    }
    await clock.press("Enter")
    await expectToast(time, "09:30에 알려드려요.")
    assert.deepEqual(errors, [])
    console.log(
      "통과: 날짜 윤일·키보드·패널 포커스, 범위 입력·연속 선택 표시, 시간 범위·시간/분 선택과 제출·리셋",
      dark ? "다크/좁은 화면/모션 감소" : "라이트"
    )
    await page.close()
  }
} finally {
  await browser.close()
}
