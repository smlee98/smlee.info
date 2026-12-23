import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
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
      viewport: { width: dark ? 360 : 1440, height: 900 },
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
    const open = async (slug) => {
      await page.goto(
        (process.env.SITE_URL ?? "http://127.0.0.1:3174") +
          "/components?component=" +
          slug
      )
      const demo = page.locator('[data-ui-demo="' + slug + '"]')
      await demo.getByRole("textbox").waitFor()
      assert.equal(
        await demo.locator('input:is([type="date"],[type="time"])').count(),
        0
      )
      return demo
    }
    const date = await open("date-picker")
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
    await panel.screenshot({ path: dir + "/clock-" + dark + ".png" })
    await panel
      .getByRole("combobox", { name: "시", exact: true })
      .press("Enter")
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
    await time.getByRole("status").getByText("13:15에 알려드려요.").waitFor()
    await time.getByRole("button", { name: "초기화", exact: true }).click()
    assert.equal(await clock.inputValue(), "09:30")
    assert.equal(await clock.evaluate((e) => e.checkValidity()), true)
    assert.deepEqual(errors, [])
    console.log(
      "통과: 날짜 윤일·키보드 및 패널 포커스, 시간 범위·시간/분 선택과 제출·리셋",
      dark ? "다크/좁은 화면/모션 감소" : "라이트"
    )
    await page.close()
  }
} finally {
  await browser.close()
}
