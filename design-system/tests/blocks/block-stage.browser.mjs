import assert from "node:assert/strict"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const base = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const errors = []
const stage = (page) => page.locator(".block-studio")
const field = (page) => stage(page).locator('input[type="email"]')
const slider = (page) => stage(page).getByRole("slider", { name: /너비 조절/ })
const control = (page, name) => stage(page).getByLabel(name, { exact: true })
const waitWidth = (page, value) =>
  page.waitForFunction((width) => {
    const canvas = document.querySelector(".block-canvas")
    if (!canvas) return false
    const actual = canvas.clientWidth
    return (
      actual === (width ?? canvas.parentElement.clientWidth) &&
      document.querySelector(".block-width")?.textContent === actual + "px"
    )
  }, value)

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } })
  page.setDefaultTimeout(15000)
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto(base + "/components/blocks/sign-in", {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  })
  await field(page).fill("preview@example.com")
  await waitWidth(page, null)
  await control(page, "태블릿").click()
  await waitWidth(page, 768)
  await slider(page).press("ArrowLeft")
  await waitWidth(page, 767)
  await slider(page).press("Home")
  await waitWidth(page, 320)
  await control(page, "모바일").click()
  await waitWidth(page, 375)
  const grip = stage(page).locator(".block-grip")
  await grip.scrollIntoViewIfNeeded()
  const { x, y, width, height } = await grip.boundingBox()
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x + width / 2 + 45, y + height / 2, { steps: 8 })
  await page.mouse.up()
  await waitWidth(page, 465)
  assert.equal(await field(page).inputValue(), "preview@example.com")
  await control(page, "크게 보기").click()
  await waitWidth(page, 465)
  await control(page, "예제 초기화").click()
  assert.equal(await field(page).inputValue(), "")
  await page.keyboard.press("Escape")
  await control(page, "크게 보기").and(page.locator(":focus")).waitFor()
  await control(page, "자동 맞춤").click()
  await waitWidth(page, null)
  await page.getByText("동작 줄이기", { exact: true }).click()
  await field(page).fill("private@example.com")
  const opening = page.waitForEvent("popup")
  await control(page, "새 창에서 미리보기").click()
  const popup = await opening
  popup.on("pageerror", (error) => errors.push(error.message))
  await field(popup).waitFor()
  assert.equal(new URL(popup.url()).pathname, "/block-preview/sign-in")
  assert.equal(await popup.evaluate(() => window.opener), null)
  assert.equal(await field(popup).inputValue(), "")
  assert.equal(
    await popup
      .locator("[data-ui-motion]")
      .first()
      .getAttribute("data-ui-motion"),
    "reduce"
  )
  assert.match(
    await popup.locator('meta[name="robots"]').getAttribute("content"),
    /noindex/
  )
  assert.equal(await popup.locator("[data-gallery-ready]").count(), 0)
  await waitWidth(popup, null)
  await popup.setViewportSize({ width: 320, height: 720 })
  await waitWidth(popup, 320)
  await control(popup, "데스크톱").click()
  await waitWidth(popup, 1024)
  assert.equal(
    await popup
      .locator(".block-canvas")
      .evaluate((el) => getComputedStyle(el).transitionDuration),
    "0s"
  )
  assert.ok(
    await popup.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  )
  await control(popup, "자동 맞춤").click()
  await waitWidth(popup, 320)
  await field(popup).fill("popup@example.com")
  await control(popup, "예제 초기화").click()
  assert.equal(await field(popup).inputValue(), "")
  assert.equal(await field(page).inputValue(), "private@example.com")
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  for (const path of ["/components/blocks/", "/block-preview/"]) {
    await page.goto(base + path + "answer-comparison")
    const standalone = path === "/block-preview/"
    if (standalone)
      await stage(page).and(page.locator('[data-detached="true"]')).waitFor()
    else await control(page, "크게 보기").click()
    await stage(page).getByRole("button", { name: "응답 복사" }).first().click()
    const notice = page
      .locator("[data-sonner-toast]")
      .filter({ hasText: "응답을 복사했어요." })
    await notice.waitFor()
    assert.equal(
      await page.locator("#site-notifications section[aria-live]").count(),
      1
    )
    assert.equal(
      await notice.evaluate((node) =>
        Boolean(node.closest('[inert],[aria-hidden="true"]'))
      ),
      false
    )
    if (!standalone) {
      await page.keyboard.press("Escape")
      await control(page, "크게 보기").and(page.locator(":focus")).waitFor()
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    "PASS block width, drag, keyboard, reset, isolated preview, reduced motion"
  )
} finally {
  await browser.close()
}
