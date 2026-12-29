import assert from "node:assert/strict"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const url =
  (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components?component="
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
try {
  const page = await browser.newPage({
    viewport: { width: 320, height: 790 },
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    permissions: ["clipboard-read", "clipboard-write"],
  })
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.setDefaultTimeout(10000)
  await page.goto(url + "tooltip")
  const info = page.getByRole("button", { name: "자동 저장" })
  await info.tap()
  const tip = page.getByRole("tooltip")
  await tip.waitFor()
  assert.match(await tip.textContent(), /편집할 때마다 저장/)
  await info.tap()
  await tip.waitFor({ state: "hidden" })
  await info.tap()
  await tip.waitFor()
  await page.locator("#component-heading").tap()
  await tip.waitFor({ state: "hidden" })
  console.log("PASS tooltip opens on tap, closes on second tap or outside tap")
  await page.goto(url + "error-message")
  const email = page.getByRole("textbox", { name: "이메일" })
  await email.fill("team@example.com")
  await page.getByRole("button", { name: "다시 확인" }).tap()
  const success = await expectToast(
    page.locator(".showcase-detail"),
    "이메일 주소를 확인했어요."
  )
  await email.fill("wrong")
  await success.waitFor({ state: "hidden" })
  await page.getByRole("button", { name: "다시 확인" }).tap()
  assert.equal(await email.getAttribute("aria-invalid"), "true")
  assert.ok(await email.evaluate((el) => el.matches(":focus")))
  console.log(
    "PASS editing after success restores error focus, without a second success"
  )
  let offline = true
  await page.route("**/r/demo-switch.json", (route) =>
    offline ? route.abort() : route.continue()
  )
  await page.goto(url + "switch")
  const retry = page.getByRole("button", { name: "다시 불러오기" })
  await retry.waitFor()
  const toggle = page.locator(".showcase-detail").getByRole("switch").first()
  const initial = await toggle.getAttribute("aria-checked")
  await toggle.tap()
  const size = page.getByRole("combobox", { name: "스위치 크기" })
  await size.tap()
  await page.getByRole("option", { name: "크게", exact: true }).tap()
  const copy = page.getByRole("button", { name: "코드 복사", exact: true })
  assert.ok(await copy.isDisabled())
  offline = false
  await retry.tap()
  const source = page.locator("pre[data-example]")
  await source.filter({ hasText: 'size = "lg"' }).waitFor()
  assert.notEqual(await toggle.getAttribute("aria-checked"), initial)
  const reset = page.getByRole("button", { name: "예제 초기화", exact: true })
  await reset.tap()
  await source.filter({ hasText: 'size = "default"' }).waitFor()
  assert.equal(await toggle.getAttribute("aria-checked"), initial)
  await copy.tap()
  assert.equal(
    (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
      "\r\n",
      "\n"
    ),
    (await source.textContent()).replaceAll("\r\n", "\n")
  )
  console.log(
    "PASS failed source retry, settings and preview reset, copied code matches displayed source"
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
