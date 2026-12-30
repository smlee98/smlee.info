import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"

const browser = await launchBrowser()
const site = process.env.SITE_URL ?? "http://localhost:3000"
const out = ".omx/block-review"
await mkdir(out, { recursive: true })
const named = (view, role, name) => view.getByRole(role, { name, exact: true })

async function run(width, colorScheme) {
  const mobile = width < 500
  const page = await browser.newPage({
    viewport: { width, height: 920 },
    hasTouch: mobile,
    isMobile: mobile,
    colorScheme,
    reducedMotion: mobile ? "reduce" : "no-preference",
  })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("request", (request) => {
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(request.method()) &&
      !request.url().includes("/__nextjs")
    )
      errors.push(request.url())
  })
  const click = (locator) => (mobile ? locator.tap() : locator.click())
  const fits = async (view) =>
    assert.ok(
      await view.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1
      )
    )
  const open = async (slug) => {
    await page.goto(site + "/components/blocks/" + slug, {
      waitUntil: "domcontentloaded",
      timeout: 40000,
    })
    const view = page.locator('[data-block-preview="' + slug + '"]')
    await view.waitFor()
    await fits(view)
    return view
  }
  const shot = (view, key) =>
    view.screenshot({
      path: out + "/" + key + "-" + width + ".png",
      animations: "disabled",
    })
  const select = async (view, field, option) => {
    await click(named(view, "combobox", field))
    await click(named(page, "option", option))
  }
  const invoices = await open("invoices")
  await invoices
    .getByRole("status")
    .getByText("45,000원", { exact: true })
    .waitFor()
  const totals = invoices.getByRole("status")
  const completed = totals.getByText("결제 완료", { exact: true }).locator("..")
  const upcoming = totals.getByText("결제 예정", { exact: true }).locator("..")
  await completed.getByText("3건", { exact: true }).waitFor()
  await completed.getByText("45,000원", { exact: true }).waitFor()
  await upcoming.getByText("1건", { exact: true }).waitFor()
  await upcoming.getByText("9,000원", { exact: true }).waitFor()
  await shot(invoices, "invoices")
  await select(invoices, "결제 상태", "결제 예정")
  await completed.getByText("0원", { exact: true }).waitFor()
  await upcoming.getByText("9,000원", { exact: true }).waitFor()
  assert.equal(await named(invoices, "button", "영수증 보기").count(), 0)
  await select(invoices, "결제 상태", "전체 상태")
  await select(invoices, "청구 기간", "2026년 12월")
  await invoices.getByText("1건", { exact: true }).waitFor()
  await invoices.getByRole("status").getByText("0원", { exact: true }).waitFor()
  await select(invoices, "결제 상태", "결제 완료")
  await invoices.getByText("조건에 맞는 청구 내역이 없어요.").waitFor()
  await select(invoices, "청구 기간", "전체 기간")
  await invoices.getByText("3건", { exact: true }).waitFor()
  await select(invoices, "청구 기간", "2026년 11월")
  await click(invoices.getByRole("button", { name: /11월/ }))
  await invoices.getByText("추가 저장 공간").waitFor()
  const receipt = named(invoices, "button", "영수증 보기")
  await click(receipt)
  const dialog = named(page, "dialog", "예시 영수증")
  await dialog.getByText("ST-2611-07", { exact: true }).waitFor()
  await dialog.getByText("18,000원", { exact: true }).waitFor()
  await click(named(dialog, "button", "확인"))
  await dialog.waitFor({ state: "hidden" })
  await receipt.and(page.locator(":focus")).waitFor()
  await fits(invoices)

  const usage = await open("usage-limit")
  const slider = named(usage, "slider", "알림 기준 (%)")
  assert.equal(await slider.getAttribute("aria-valuenow"), "80")
  await slider.press("ArrowLeft")
  await usage.getByText("현재 사용량이 알림 기준에 도달했어요.").waitFor()
  await shot(usage, "usage-limit")
  const toggler = named(usage, "switch", "사용량 알림")
  await click(toggler)
  await usage.getByText("알림을 껐어요.", { exact: true }).waitFor()
  assert.equal(await slider.getAttribute("data-disabled"), "")
  await click(named(usage, "radio", "초과 예시"))
  const overage = usage.getByText("한도를 11 GB 넘었어요.")
  await overage.waitFor()
  const total = usage.getByText("111%", { exact: true })
  const warning = await overage.boundingBox()
  const fraction = await total.boundingBox()
  assert.ok(warning.y + warning.height <= fraction.y)
  assert.ok(
    await overage.evaluate((el) => {
      const percentage = el.nextElementSibling.lastElementChild
      return (
        parseFloat(getComputedStyle(el).fontSize) >
        parseFloat(getComputedStyle(percentage).fontSize)
      )
    })
  )
  assert.equal(
    await usage.getByRole("progressbar").getAttribute("aria-valuenow"),
    "100"
  )
  await click(toggler)
  assert.equal(await slider.getAttribute("aria-valuenow"), "75")
  await shot(usage, "usage-over")
  await click(named(usage, "radio", "현재"))
  await usage.getByText("22 GB 더 사용할 수 있어요.").waitFor()
  assert.equal(await overage.count(), 0)
  await fits(usage)
  assert.deepEqual(errors, [])
  console.log(
    "PASS",
    width,
    colorScheme,
    "invoice filters, empty state, receipt focus, usage overage and threshold controls"
  )
  await page.close()
}
try {
  await run(1440, "light")
  await run(320, "dark")
} finally {
  await browser.close()
}
