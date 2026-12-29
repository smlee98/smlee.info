import assert from "node:assert/strict"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const base = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const page = await browser.newPage({
  viewport: { width: 768, height: 960 },
  reducedMotion: "reduce",
})
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
page.setDefaultTimeout(10000)
const active = page.locator(
  "[data-sonner-toast][data-visible=true]:not([data-removed=true])"
)
const button = (root, name) => root.getByRole("button", { name, exact: true })
async function visit(slug) {
  await page.goto(base + "/components/view/" + slug, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  })
  const demo = page.locator('[data-ui-demo="' + slug + '"]')
  await demo.getByRole("button").first().waitFor()
  return demo
}
async function silent() {
  // Allow the scheduled Sonner subscription and paint to run before checking.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  )
  assert.equal(await active.count(), 0)
}
try {
  const time = await visit("time-field")
  const input = time.getByRole("textbox")
  const apply = button(time, "적용")
  const start = await apply.boundingBox()
  for (const invalid of ["", "07:59", "22:01"]) {
    await input.fill(invalid)
    await input.press("Enter")
    assert.equal(await input.evaluate((e) => e.validity.valid), false)
    await button(time, "초기화").click()
    await silent()
  }
  assert.equal(await input.inputValue(), "09:30")
  await apply.click()
  await expectToast(time, "09:30에 알려드려요.")
  await input.fill("18:45")
  await input.press("Enter")
  await input.press("Enter")
  await expectToast(time, "18:45에 알려드려요.")
  assert.equal(await active.count(), 1)
  assert.deepEqual(await apply.boundingBox(), start)
  // Re-submit while Sonner still owns the exiting node, not after a clean unmount.
  await page.waitForFunction(() =>
    document.querySelector("[data-sonner-toast][data-removed=true]")
  )
  await page.keyboard.press("Enter")
  await page
    .locator("[data-sonner-toast][data-removed=true]")
    .waitFor({ state: "detached" })
  await expectToast(time, "18:45에 알려드려요.")
  console.log("PASS validated submission, Enter, replay and stable frame")
  const alert = await visit("alert-dialog")
  const trigger = button(alert, "초안 삭제")
  const dialog = page.getByRole("alertdialog")
  for (const method of ["cancel", "escape", "delete", "delete"]) {
    await trigger.press("Enter")
    await button(dialog, "취소").and(page.locator(":focus")).waitFor()
    if (method === "escape") await page.keyboard.press("Escape")
    else
      await button(dialog, method === "cancel" ? "취소" : "삭제").press("Enter")
    await dialog.waitFor({ state: "detached" })
    await trigger.and(page.locator(":focus")).waitFor()
    if (method === "delete") await expectToast(alert, "예시 초안을 삭제했어요.")
    else await silent()
  }
  assert.equal(await active.count(), 1)
  assert.equal(await alert.getByRole("status").count(), 0)
  console.log("PASS confirm-only delete, no inline result or focus loss")
  const bar = await visit("action-bar")
  await button(bar, "보관").click()
  await expectToast(bar, "1개 보관했어요.")
  await bar.getByRole("checkbox", { name: "주간 회의록" }).click()
  await button(bar, "보관").click()
  await bar.getByText("보관할 문서가 없어요").waitFor()
  await active.waitFor({ state: "hidden" })
  for (const count of [1, 2]) {
    await button(bar, "되돌리기").click()
    await expectToast(bar, "1개 복원했어요.")
    await bar
      .getByRole("heading", { name: "최근 문서" })
      .and(page.locator(":focus"))
      .waitFor()
    assert.equal(await bar.getByRole("checkbox").count(), count)
    await bar.getByRole("checkbox", { name: "주간 회의록" }).waitFor()
  }
  console.log("PASS last batch first, durable undo after expiry")
  const group = await visit("input-group")
  const copy = button(group, "주소 복사")
  await page.evaluate(() => {
    window.writes = []
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: (text) =>
          new Promise((resolve, reject) =>
            window.writes.push({ text, resolve, reject })
          ),
      },
    })
  })
  await copy.click()
  await copy.click()
  assert.equal(await page.evaluate(() => window.writes.length), 1)
  await group.getByRole("textbox").fill("new")
  await page.evaluate(() => window.writes[0].resolve())
  await silent()
  await copy.click()
  await page.evaluate(() => window.writes[1].reject(new Error("denied")))
  await group
    .getByRole("status")
    .getByText("주소를 직접 복사해 주세요.")
    .waitFor()
  await silent()
  await copy.click()
  await page.evaluate(() => window.writes[2].resolve())
  await expectToast(group, "주소를 복사했어요.", "복사했어요")
  assert.equal(await group.getByRole("status").count(), 0)
  console.log("PASS pending copy, stale resolution, rejection, retry")
  const install = button(page, "설치 명령 복사")
  await install.click()
  await page.getByRole("radio", { name: "pnpm", exact: true }).focus()
  await page.keyboard.press("Space")
  await page
    .locator("code.showcase-doc-snippet")
    .filter({ hasText: "pnpm dlx" })
    .waitFor()
  await install.click()
  const requests = await page.evaluate(() =>
    window.writes.slice(3).map((w) => w.text)
  )
  assert.equal(requests.length, 2)
  assert.match(requests[0], /^npx /)
  assert.match(requests[1], /^pnpm dlx /)
  await page.evaluate(() => window.writes[3].resolve())
  await page.waitForTimeout(100)
  assert.equal(await install.locator(".lucide-check").count(), 0)
  assert.equal(await active.getByText("설치 명령을 복사했어요.").count(), 0)
  await page.evaluate(() => window.writes[4].resolve())
  await expectToast(install, "설치 명령을 복사했어요.")
  await install.locator(".lucide-check").waitFor()
  console.log("PASS switching package manager invalidates the previous copy")

  for (const [slug, label, message] of [
    ["spinner", "새로고침", "받은 편지함을 업데이트했어요."],
    ["pressable-feedback", "보내기", "메시지를 보냈어요."],
  ]) {
    const demo = await visit(slug)
    const trigger = demo.getByRole("button", { name: new RegExp(label) })
    await trigger.press("Enter")
    await expectToast(demo, message)
    await trigger.and(page.locator(":focus")).waitFor()
    await trigger.press("Enter")
    await install.focus()
    await page.waitForFunction(
      () => !document.querySelector("[data-ui-demo] button[aria-busy=true]")
    )
    await install.and(page.locator(":focus")).waitFor()
  }
  console.log("PASS keyboard focus recovery without stealing focus")
  const prompt = await visit("prompt-input")
  const text = prompt.getByRole("textbox")
  await text.fill("비공개 입력")
  await text.press("Enter")
  await button(prompt, "응답 중지").click()
  await prompt.getByText("응답 생성을 중지했어요.").waitFor()
  // Wait beyond the simulated response deadline.
  await page.waitForTimeout(900)
  await silent()
  await text.fill("비공개 입력")
  await text.press("Enter")
  await expectToast(prompt, "예시 메시지를 받았어요.")
  assert.doesNotMatch(await active.innerText(), /비공개/)
  assert.deepEqual(errors, [])
  console.log("PASS interrupted response, private input omitted")
} finally {
  await browser.close()
}
