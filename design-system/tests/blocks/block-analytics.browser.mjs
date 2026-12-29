import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const site = process.env.SITE_URL ?? "http://localhost:3000"
const dir = ".omx/block-review"
await mkdir(dir, { recursive: true })
const button = (el, name) => el.getByRole("button", { name, exact: true })

async function run(width, colorScheme) {
  const mobile = width < 500
  const p = await browser.newPage({
    colorScheme,
    viewport: { width, height: 920 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: mobile ? "reduce" : "no-preference",
  })
  const errors = []
  const click = (locator) => (mobile ? locator.tap() : locator.click())
  p.setDefaultTimeout(12000)
  p.on("pageerror", (e) => errors.push(e.message))
  p.on("request", (r) => {
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(r.method()) &&
      !r.url().includes("/__nextjs")
    )
      errors.push(r.url())
  })
  const fit = async (view) => {
    assert.ok(
      await view.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1
      )
    )
  }
  async function open(name) {
    await p.goto(site + "/components/blocks?component=block-" + name, {
      waitUntil: "domcontentloaded",
      timeout: 40000,
    })
    const view = p.locator('[data-block-preview="' + name + '"]')
    await view.waitFor()
    await view.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
    await fit(view)
    return view
  }
  const shot = (view, name) =>
    view.screenshot({
      path: dir + "/" + name + "-" + width + ".png",
      animations: "disabled",
    })
  const goal = await open("goal")
  await goal.getByText("목표까지 226명 남았어요.").waitFor()
  const edit = button(goal, "가입 목표 수정")
  await click(edit)
  const dialog = p.getByRole("dialog", { name: "가입 목표 수정" })
  const input = dialog.getByRole("spinbutton")
  await input.fill("0")
  await click(button(dialog, "목표 저장"))
  await dialog.getByRole("alert").waitFor()
  await input.fill("900")
  await click(button(dialog, "목표 저장"))
  await goal.getByText("목표보다 74명 더 가입했어요.").waitFor()
  assert.equal(await goal.locator("meter").getAttribute("max"), "900")
  await edit.and(p.locator(":focus")).waitFor()
  await click(edit)
  await input.fill("974")
  await click(button(dialog, "취소"))
  await goal.getByText("목표보다 74명 더 가입했어요.").waitFor()
  await click(edit)
  await input.fill("974")
  await input.press("Enter")
  await goal.getByText("목표를 달성했어요.").waitFor()
  await fit(goal)
  const source = await open("acquisition")
  const chart = source.getByRole("group", { name: "경로별 방문자" })
  const legend = source.getByRole("group", { name: "유입 경로 선택" })
  const buttons = legend.getByRole("button")
  await click(buttons.nth(1))
  assert.equal(await buttons.nth(1).getAttribute("aria-pressed"), "true")
  await chart.press("End")
  await chart.press("Enter")
  assert.equal(await buttons.nth(3).getAttribute("aria-pressed"), "true")
  await chart.press("Escape")
  const path = chart.locator("path").nth(0)
  const pos = await path.evaluate((el) => {
    const point = el
      .getPointAtLength(el.getTotalLength() / 2)
      .matrixTransform(el.getScreenCTM())
    return { x: point.x, y: point.y }
  })
  if (mobile) await p.touchscreen.tap(pos.x, pos.y)
  else await p.mouse.click(pos.x, pos.y)
  await buttons.nth(0).and(p.locator('[aria-pressed="true"]')).waitFor()
  await chart.press("Escape")
  assert.match(await source.locator("dl").innerText(), /4,269/)
  await fit(source)

  const funnel = await open("funnel")
  const device = funnel.getByRole("combobox", { name: "접속 기기" })
  await funnel.getByText("26.4%").waitFor()
  await click(device)
  await click(p.getByRole("option", { name: "태블릿" }))
  const rows = funnel
    .getByRole("table", { name: "전환 및 이탈" })
    .locator("tbody tr")
  assert.equal(await rows.nth(2).locator("td").nth(1).textContent(), "0%")
  assert.equal(await rows.last().locator("td").nth(1).textContent(), "—")
  await fit(funnel)
  await shot(funnel, "funnel-zero")

  const view = await open("comparison")
  const previous = button(view, "직전 기간 표시")
  const line = view.getByRole("group", { name: "선택한 날짜별 방문 추이" })
  await view.getByText("1일 누락").waitFor()
  await line.press("Home")
  await line.press("ArrowRight")
  await line.press("ArrowRight")
  assert.match(await line.getByRole("status").innerText(), /값 없음/)
  await line.press("Escape")
  await click(previous)
  assert.equal(await previous.getAttribute("aria-pressed"), "false")
  await view.getByText("기간 카드를 눌러 한쪽만 볼 수 있어요.").waitFor()
  await click(previous)
  const dateButton = view.getByRole("button", { name: /2026\.12/ })
  await click(dateButton)
  const dates = p.getByRole("dialog", { name: "기간 선택" })
  const first = dates.getByLabel("시작일", { exact: true })
  const last = dates.getByLabel("종료일", { exact: true })
  await first.fill("2026-11-01")
  await first.press("Tab")
  await view.getByText("최대 31일까지 비교할 수 있어요.").waitFor()
  await first.fill("2026-12-23")
  await first.press("Tab")
  await last.fill("2026-12-23")
  await last.press("Tab")
  await p.keyboard.press("Escape")
  await line.waitFor()
  assert.equal(await line.locator("circle").count(), 2)
  await click(button(view, "비교 기간 초기화"))
  await view.getByText("1일 누락").waitFor()
  await fit(view)
  await shot(view, "comparison")
  assert.deepEqual(errors, [])
  console.log(
    "PASS",
    width,
    colorScheme,
    "goals, pie pointer / keyboard, zero bases, missing and single dates, series switching"
  )
  await p.close()
}
try {
  await run(1440, "light")
  await run(320, "dark")
} finally {
  await browser.close()
}
