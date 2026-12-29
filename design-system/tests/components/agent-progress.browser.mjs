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
const base = process.env.SITE_URL ?? "http://localhost:3000"
const out = ".omx/surface-pass/agent-progress"
await mkdir(out, { recursive: true })

try {
  for (const width of [1440, 320]) {
    const theme = width === 320 ? "dark" : "light"
    const page = await browser.newPage({
      viewport: { width, height: 924 },
      colorScheme: theme,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
      hasTouch: width === 320,
    })
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    await page.addInitScript((theme) => (localStorage.theme = theme), theme)
    await page.goto(base + "/components?component=agent-progress", {
      waitUntil: "domcontentloaded",
    })
    const stage = page.locator(
      '[data-ui-demo="agent-progress"][data-detail="true"]'
    )
    const progress = stage.locator('[data-work="progress"]')
    const list = progress.getByRole("list")
    const button = (name) => stage.getByRole("button", { name, exact: true })
    const read = (name) =>
      progress.getByRole("status").getByText(name).waitFor()
    await list.getByText("릴리스 노트 작성", { exact: true }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await stage.screenshot({ path: out + "/initial-" + theme + ".png" })
    const hit = (locator) =>
      width === 320 ? locator.tap() : locator.press("Space")
    await hit(button("작업 시작"))
    await list
      .locator('[aria-current="step"]')
      .getByText("릴리스 노트 작성", { exact: true })
      .waitFor()
    await stage.screenshot({ path: out + "/active-" + theme + ".png" })
    await hit(button("중단"))
    await list.getByText("· 중단", { exact: true }).waitFor()
    assert.equal(
      await button("이어서 작업").evaluate(
        (node) => node === document.activeElement
      ),
      true
    )
    await hit(button("오류 표시"))
    await list.getByText("· 오류", { exact: true }).waitFor()
    await stage.screenshot({ path: out + "/error-" + theme + ".png" })
    await hit(button("다시 시도"))
    await hit(button("초안 작성 완료"))
    await list
      .locator('[aria-current="step"]')
      .getByText("검토 요청", { exact: true })
      .waitFor()
    await read(/3단계 중 2단계 완료/)
    await hit(button("검토 요청"))
    await read(/3단계 중 3단계 완료/)
    assert.equal(await list.locator('[aria-current="step"]').count(), 0)
    await hit(button("처음부터"))
    await read(/3단계 중 1단계 완료/)
    const trigger = progress.getByRole("button", { name: /릴리스 노트 준비/ })
    await hit(trigger)
    await list.waitFor({ state: "hidden" })
    await hit(trigger)
    await list.waitFor()
    // Check dimensions without the intentional 4px keyboard focus outline.
    await trigger.blur()
    assert.equal(
      await progress.evaluate((el) => el.scrollWidth - el.clientWidth),
      0
    )
    assert.deepEqual(errors, [])
    await page.close()
    console.log(
      "PASS AgentProgress",
      width,
      theme,
      "cancel/error/focus/finish/reset/disclosure"
    )
  }
} finally {
  await browser.close()
}
