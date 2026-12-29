import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const out = ".omx/grid-polish"
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})

try {
  for (const [width, theme] of [
    [1440, "light"],
    [320, "dark"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 950 },
      colorScheme: theme,
      hasTouch: width === 320,
    })
    await page.addInitScript((mode) => (localStorage.theme = mode), theme)
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto(site + "/components?component=emoji-picker")
    const trigger = page.getByRole("button", { name: "이모지 선택" })
    if (width === 320) await trigger.tap()
    else await trigger.click()
    const popup = page.getByRole("dialog", { name: "이모지 선택" })
    const results = popup.getByRole("list", { name: "이모지 검색 결과" })
    const geometry = await results.evaluate((list) =>
      [...list.querySelectorAll("button")].map((button) => {
        const { x, y, width } = button.getBoundingClientRect()
        return { x, y, width }
      })
    )
    const columns = geometry.filter((cell) => cell.y === geometry[0].y).length
    assert.ok(columns >= 5)
    if (width === 1440) assert.equal(columns, 6)
    assert.ok(geometry[0].width >= 30)
    await popup.screenshot({ path: out + "/emoji-" + theme + ".png" })
    const cells = results.getByRole("button")
    await cells.first().focus()
    await page.keyboard.press("ArrowRight")
    assert.equal(
      await cells.nth(1).evaluate((el) => el.matches(":focus")),
      true
    )
    await page.keyboard.press("ArrowDown")
    assert.equal(
      await cells.nth(columns + 1).evaluate((el) => el.matches(":focus")),
      true
    )
    await page.keyboard.press("Home")
    assert.equal(
      await cells.nth(columns).evaluate((el) => el.matches(":focus")),
      true
    )
    await popup.getByRole("button", { name: "반응", exact: true }).click()
    assert.equal(await cells.count(), 4)
    const search = popup.getByRole("textbox", { name: "이모지 검색" })
    await search.fill("없는 단어")
    assert.equal(await cells.count(), 0)
    await popup.getByText("찾는 이모지가 없어요.").waitFor()
    await search.fill("clap")
    assert.equal(await cells.count(), 1)
    if (width === 320) await cells.first().tap()
    else await cells.first().press("Enter")
    await popup.waitFor({ state: "hidden" })
    await page.getByText("잘했어요! 👏").waitFor()

    await page.goto(site + "/components?component=range-calendar")
    const calendar = page.locator('[data-slot="calendar"]')
    await calendar.waitFor()
    const date = (n) => calendar.locator('[data-day="2026-12-' + n + '"]')
    await date(18).click()
    assert.equal(await calendar.locator("[data-range-band]").count(), 0)
    await date(23).click()
    assert.equal(
      await calendar.locator('button[aria-pressed="true"]').count(),
      6
    )
    const bands = await calendar
      .locator("[data-range-band]")
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const { x, y, width, height } = node.getBoundingClientRect()
          const cell = node.parentElement.getBoundingClientRect()
          const button = node.nextElementSibling.getBoundingClientRect()
          return {
            x,
            y,
            right: x + width,
            height,
            buttonHeight: button.height,
            kind: node.dataset.rangeBand,
            center: button.x + button.width / 2,
            cellX: cell.x,
            cellRight: cell.right,
            bg: getComputedStyle(node).backgroundColor,
          }
        })
      )
    assert.deepEqual(
      bands.map((band) => band.kind),
      ["start", "middle", "middle", "middle", "middle", "end"]
    )
    const [start, saturday, sunday, monday, tuesday, end] = bands
    const close = (a, b) => assert.ok(Math.abs(a - b) <= 1, a + " vs " + b)
    close(start.x, start.center)
    close(start.right, saturday.x)
    close(saturday.right, saturday.cellRight)
    close(sunday.x, sunday.cellX)
    assert.ok(sunday.y > saturday.y)
    close(sunday.right, monday.x)
    close(monday.right, tuesday.x)
    close(tuesday.right, end.x)
    close(end.right, end.center)
    assert.ok(
      bands.every(
        (band) =>
          band.height === band.buttonHeight &&
          band.height === (width === 320 ? 36 : 32) &&
          band.bg === start.bg
      )
    )
    await calendar.screenshot({ path: out + "/range-" + theme + ".png" })
    await date(23).press("ArrowLeft")
    assert.equal(await date(22).evaluate((el) => el.matches(":focus")), true)
    await date(22).press("Enter")
    await date(22).press("Enter")
    assert.equal(await calendar.locator("[data-range-band]").count(), 0)
    assert.equal(
      await calendar.locator('button[aria-pressed="true"]').count(),
      1
    )
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
    assert.deepEqual(errors, [])
    console.log(
      "PASS",
      width,
      theme,
      columns + " columns; keyboard/search/touch; range joins, wrap, single-day"
    )
    await page.close()
  }
} finally {
  await browser.close()
}
