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
  const panel = await open("service-status")
  const refresh = button(panel, "상태 새로고침")
  const history = button(panel, "복구 이력")
  await panel.getByText("지연", { exact: true }).waitFor()
  await click(history)
  await panel.getByText("처리 용량 확대").waitFor()
  assert.equal(await panel.locator("ol > li").count(), 2)
  await fit(panel)
  await shot(panel, "status-delay")
  if (mobile) await click(refresh)
  else await refresh.press("Enter")
  await panel.getByText("모든 서비스가 정상이에요").waitFor()
  assert.equal(await panel.locator("ol > li").count(), 3)
  assert.equal(await panel.getByText("정상", { exact: true }).count(), 3)
  assert.equal(
    await panel.locator("ol li").first().locator("strong").innerText(),
    "동기화 정상화"
  )
  if (!mobile) await refresh.and(p.locator(":focus")).waitFor()
  await click(refresh)
  await panel.getByText(/최신 상태예요/).waitFor()
  assert.equal(await panel.locator("ol > li").count(), 3)
  await shot(panel, "status-restored")
  await click(history)
  await panel.locator("ol").waitFor({ state: "hidden" })

  const feedback = await open("feedback")
  const submit = button(feedback, "의견 보내기")
  const score = (n) => feedback.getByRole("radio", { name: n + "점" })
  const note = feedback.getByRole("textbox")
  assert.ok(await submit.isDisabled())
  await click(score(3))
  if (mobile) await click(score(4))
  else {
    await p.keyboard.down("ArrowRight")
    await score(4).and(p.locator('[aria-checked="true"]')).waitFor()
    await p.keyboard.up("ArrowRight")
  }
  await feedback.getByText("편했어요", { exact: true }).waitFor()
  await note.fill("찾기 쉬웠어요.".repeat(50))
  assert.equal((await note.inputValue()).length, 300)
  await feedback.getByText("300 / 300").waitFor()
  await fit(feedback)
  await note.fill("지난달 자료도 바로 찾았어요.")
  await shot(feedback, "feedback-filled")
  await click(submit)
  const sent = feedback.getByRole("heading", { name: "의견 고마워요" })
  await sent.and(p.locator(":focus")).waitFor()
  await feedback.getByText(/실제로 전송되지 않았어요/).waitFor()
  await shot(feedback, "feedback-sent")
  await click(button(feedback, "다시 작성"))
  await score(1).and(p.locator(":focus")).waitFor()
  assert.ok(await submit.isDisabled())
  assert.equal(await note.inputValue(), "")
  await click(score(1))
  await click(submit)
  await sent.waitFor()
  await fit(feedback)
  assert.deepEqual(errors, [])
  console.log(
    "PASS",
    width,
    colorScheme,
    "incident history and recovery, repeated refresh, rating with and without notes, length cap, reset focus"
  )
  await p.close()
}
try {
  await run(1440, "light")
  await run(320, "dark")
} finally {
  await browser.close()
}
