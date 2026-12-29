import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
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

  const plans = await open("plans")
  const verify = button(plans, "변경 확인")
  const cycle = (name) => plans.getByRole("radio", { name, exact: true })
  assert.equal(await verify.isDisabled(), true)
  await click(cycle("연간"))
  await plans.getByText("매년 결제할 금액").waitFor()
  const team = plans.getByRole("radio", { name: "팀", exact: true })
  await click(team)
  await plans.getByText("180,000원", { exact: true }).last().waitFor()
  await shot(plans, "payment-plans")
  await click(verify)
  const confirm = p.getByRole("alertdialog")
  await confirm.getByText(/매년 180,000원/).waitFor()
  await shot(confirm, "payment-plan-confirm")
  await click(button(confirm, "취소"))
  await confirm.waitFor({ state: "hidden" })
  await verify.and(p.locator(":focus")).waitFor()
  assert.equal(await plans.getByText("이용 중").count(), 1)
  await click(verify)
  await click(button(confirm, "변경하기"))
  await expectToast(plans, "예시 요금제를 변경했어요.")
  await plans.getByText(/현재 계약 · 팀/).waitFor()
  await team.and(p.locator(":focus")).waitFor()
  assert.equal(await verify.isDisabled(), true)
  await click(cycle("월간"))
  await plans.getByText("매월 결제할 금액").waitFor()
  await click(verify)
  await confirm.getByText(/매월 18,000원/).waitFor()
  await p.keyboard.press("Escape")
  await verify.and(p.locator(":focus")).waitFor()
  await fit(plans)

  const cards = await open("payment-methods")
  const remove = button(cards, "삭제")
  const designate = button(cards, "기본으로 설정")
  const main = cards.getByRole("radio", { name: /업무용 카드/ })
  const backup = cards.getByRole("radio", { name: /보조 카드/ })
  assert.ok(await remove.isDisabled())
  assert.ok(await designate.isDisabled())
  assert.match(await cards.innerText(), /•••• 2048/)
  if (mobile) await click(backup)
  else {
    await main.focus()
    await p.keyboard.down("ArrowDown")
    await backup.and(p.locator(':focus[aria-checked="true"]')).waitFor()
    await p.keyboard.up("ArrowDown")
  }
  await shot(cards, "payment-methods")
  await click(remove)
  await click(button(confirm, "취소"))
  await remove.and(p.locator(":focus")).waitFor()
  assert.equal(await backup.count(), 1)
  await click(designate)
  await confirm.getByText(/•••• 7316/).waitFor()
  await click(button(confirm, "취소"))
  await designate.and(p.locator(":focus")).waitFor()
  assert.match(await main.getAttribute("aria-label"), /기본 카드/)
  assert.equal(await cards.getByText("기본 카드", { exact: true }).count(), 1)
  await click(designate)
  await click(button(confirm, "변경하기"))
  await backup.and(p.locator(":focus")).waitFor()
  assert.ok(await remove.isDisabled())
  await expectToast(cards, "보조 카드를 기본 카드로 바꿨어요.")
  await click(main)
  await click(remove)
  await confirm
    .getByRole("heading", { name: "업무용 카드를 삭제할까요?" })
    .waitFor()
  await click(button(confirm, "카드 삭제"))
  await main.waitFor({ state: "detached" })
  await backup.and(p.locator(":focus")).waitFor()
  assert.ok(await remove.isDisabled())
  await expectToast(cards, "업무용 카드를 삭제했어요.")
  await fit(cards)
  assert.deepEqual(errors, [])
  console.log(
    "PASS",
    width,
    colorScheme,
    "plan cycle, total, confirm/cancel and focus, masked cards, default switch, guarded removal"
  )
  await p.close()
}
try {
  await run(1440, "light")
  await run(320, "dark")
} finally {
  await browser.close()
}
