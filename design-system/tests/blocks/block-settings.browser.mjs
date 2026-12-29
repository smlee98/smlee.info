import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://localhost:3000"
const output = ".omx/block-review"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const button = (root, name) => root.getByRole("button", { name, exact: true })

async function check(width, colorScheme) {
  const compact = width < 500
  const p = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme,
    isMobile: compact,
    hasTouch: compact,
  })
  const errors = []
  p.on("pageerror", (error) => errors.push(error.message))
  p.on("request", (r) => {
    if (
      !["GET", "HEAD", "OPTIONS"].includes(r.method()) &&
      !r.url().startsWith(site + "/__nextjs")
    )
      errors.push(r.method() + " " + r.url())
  })
  p.setDefaultTimeout(10000)
  const click = (locator) => (compact ? locator.tap() : locator.click())
  async function open(slug) {
    await p.goto(site + "/components/blocks?component=block-" + slug, {
      waitUntil: "domcontentloaded",
    })
    const panel = p.locator('[data-block-preview="' + slug + '"]')
    await panel.waitFor()
    await panel.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
    assert.ok(
      await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)
    )
    return panel
  }
  const snap = (locator, name) =>
    locator.screenshot({
      path: output + "/settings-" + name + "-" + width + ".png",
      animations: "disabled",
    })
  const dialog = p.getByRole("alertdialog")
  const appearance = await open("appearance")
  const preview = appearance.locator("[data-theme-preview]")
  const color = () =>
    preview.evaluate((el) => getComputedStyle(el).backgroundColor)
  await click(appearance.getByRole("radio", { name: "다크", exact: true }))
  const dark = await colorAfterTransition()
  async function colorAfterTransition() {
    await preview.evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((a) => a.finished))
    })
    return color()
  }
  await click(appearance.getByRole("radio", { name: "라이트", exact: true }))
  assert.notEqual(await colorAfterTransition(), dark)
  await click(appearance.getByRole("radio", { name: "보라" }))
  assert.equal(
    await preview
      .locator("span")
      .first()
      .evaluate(
        (el) =>
          getComputedStyle(el).backgroundColor === "rgb(112, 69, 217)" ||
          el.style.backgroundColor === "rgb(112, 69, 217)"
      ),
    true
  )
  await click(appearance.getByRole("switch"))
  assert.equal(await preview.getAttribute("data-ui-motion"), "reduce")
  await snap(appearance, "appearance")
  await click(button(appearance, "기본값"))
  assert.equal(await preview.getAttribute("data-theme-preview"), "system")
  assert.equal(
    await appearance.getByRole("radio", { name: "파랑" }).isChecked(),
    true
  )
  assert.equal(
    await appearance.getByRole("switch").getAttribute("aria-checked"),
    "false"
  )

  const devices = await open("devices")
  assert.equal(await button(devices, "MacBook Pro 로그아웃").count(), 0)
  const phone = button(devices, "iPhone 16 로그아웃")
  await click(phone)
  await click(button(dialog, "취소"))
  await phone.and(p.locator(":focus")).waitFor()
  await click(phone)
  await dialog.getByText("서울 · 12분 전").waitFor()
  await click(button(dialog, "로그아웃"))
  await phone.waitFor({ state: "detached" })
  await devices.getByText("3대").waitFor()
  await button(devices, "Windows PC 로그아웃")
    .and(p.locator(":focus"))
    .waitFor()
  await expectToast(devices, "iPhone 16에서 로그아웃했어요.")
  await snap(devices, "devices")

  const services = await open("integrations")
  async function confirmService(action, nextTrigger) {
    // Radix keeps the content mounted for the exit animation. Checking only
    // the final row misses a prompt that reverses itself while fading out.
    const titles = await dialog.getByRole("heading").evaluateHandle((node) => {
      const seen = new Set([node.textContent])
      const observer = new MutationObserver(() => seen.add(node.textContent))
      observer.observe(node, {
        childList: true,
        characterData: true,
        subtree: true,
      })
      return { seen, observer }
    })
    await click(button(dialog, "연결 " + action))
    await dialog.waitFor({ state: "detached" })
    const seen = await titles.evaluate(({ seen, observer }) => {
      observer.disconnect()
      return [...seen]
    })
    await titles.dispose()
    assert.deepEqual(seen, [`팀 메신저 연결을 ${action}할까요?`])
    await nextTrigger.and(p.locator(":focus")).waitFor()
  }
  await click(button(services, "팀 메신저 연결"))
  await dialog.getByText(/선택한 채널/).waitFor()
  await snap(dialog, "permission")
  const connected = button(services, "팀 메신저 연결 해제")
  await confirmService("허용", connected)
  await click(connected)
  await p.keyboard.press("Escape")
  await connected.and(p.locator(":focus")).waitFor()
  await click(connected)
  await confirmService("해제", button(services, "팀 메신저 연결"))
  await button(services, "팀 메신저 연결").waitFor()
  await expectToast(services, "팀 메신저 연결을 해제했어요.")

  const workspace = await open("delete-workspace")
  const trigger = button(workspace, "작업실 삭제하기")
  await click(trigger)
  const field = dialog.getByRole("textbox", { name: "삭제할 작업실 이름" })
  await field.and(p.locator(":focus")).waitFor()
  await field.fill("studio")
  const remove = button(dialog, "영구 삭제")
  assert.equal(await remove.isDisabled(), true)
  await field.press("Enter")
  await dialog.waitFor()
  await click(button(dialog, "취소"))
  await trigger.and(p.locator(":focus")).waitFor()
  await click(trigger)
  assert.equal(await field.inputValue(), "")
  await field.fill("Studio")
  await snap(dialog, "warning")
  await click(remove)
  await workspace
    .getByText("삭제 과정을 마쳤어요")
    .and(p.locator(":focus"))
    .waitFor()
  await click(button(workspace, "다시 체험하기"))
  await trigger.and(p.locator(":focus")).waitFor()
  assert.ok(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1
    )
  )
  assert.deepEqual(errors, [])
  console.log(
    "PASS settings",
    width,
    colorScheme,
    "appearance, revoke, permissions, exact name confirmation, cancel/reset, no writes"
  )
  await p.close()
}
try {
  await mkdir(output, { recursive: true })
  await check(1440, "light")
  await check(320, "dark")
} finally {
  await browser.close()
}
