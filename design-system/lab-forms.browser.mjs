import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"
import { homedir } from "node:os"
import { join } from "node:path"

const { chromium } = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const dir =
  join(process.env.SML_REVIEW_DIR ?? join(homedir(), ".sml-review"), "forms") +
  "/"
await fs.mkdir(dir, { recursive: true })
const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const p = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const errors = []
p.on("pageerror", (e) => errors.push(e.message))
const shots = async (locator, name) =>
  locator.screenshot({ path: dir + "/" + name + ".png" })
const open = async (slug) => {
  await p.goto(base + "?component=" + slug, { waitUntil: "domcontentloaded" })
  const demo = p.locator("[data-ui-demo=" + slug + "]")
  await demo.waitFor()
  return demo
}
const pause = (ms) => p.waitForTimeout(ms)
try {
  let d = await open("switch")
  const toggle = d.getByRole("switch", { name: "새 댓글 알림" })
  const thumb = toggle.locator("[data-slot=switch-thumb]")
  await thumb.waitFor()
  const read = () =>
    thumb.evaluate((e) => ({
      x: parseFloat(getComputedStyle(e).insetInlineStart),
      w: parseFloat(getComputedStyle(e, "::before").width),
      move: getComputedStyle(e).transitionDuration,
      color: getComputedStyle(e.parentElement).transitionDuration,
      h: e.parentElement.offsetHeight,
      trackW: e.parentElement.offsetWidth,
    }))
  assert.deepEqual(await read(), {
    x: 26,
    w: 22,
    move: "0.285s",
    color: "0.3s",
    h: 28,
    trackW: 51,
  })
  await shots(d, "switch-0")
  await toggle.hover()
  await p.mouse.down()
  await pause(220)
  assert.deepEqual([(await read()).x, (await read()).w], [26, 28])
  await shots(d, "switch-held")
  await p.mouse.move(4, 4)
  await p.mouse.up()
  assert.equal(await toggle.getAttribute("aria-checked"), "true")
  await toggle.press("Space")
  assert.equal(await toggle.getAttribute("aria-checked"), "false")
  await pause(160)
  const mid = (await read()).x
  assert.ok(mid < 23 && mid >= 0, "spring moved: " + mid)
  await shots(d, "switch-mid")
  await toggle.press("Space")
  await pause(440)
  assert.deepEqual([(await read()).x, (await read()).w], [26, 22])
  await shots(d, "switch-end")

  d = await open("checkbox")
  const check = d.getByRole("checkbox", { name: "모든 작업 완료" })
  await check.press("Space")
  const draw = check.locator("[data-draw]")
  const drawStyle = () =>
    draw.evaluate((e) => {
      const s = getComputedStyle(e)
      return [
        s.animationDuration,
        s.animationDelay,
        parseFloat(s.strokeDashoffset),
      ]
    })
  assert.deepEqual((await drawStyle()).slice(0, 2), ["0.35s", "0.08s"])
  await pause(150)
  const partial = (await drawStyle())[2]
  assert.ok(partial > 0 && partial < 1)
  await shots(d, "check-mid")
  await pause(330)
  assert.equal((await drawStyle())[2], 0)
  await shots(d, "check-end")

  for (const [slug, label, offset] of [
    ["input", "이름", -10],
    ["text-field", "이메일", -22],
  ]) {
    d = await open(slug)
    const input = d.getByRole("textbox", { name: label, exact: true })
    await input.waitFor()
    await input.fill("")
    await input.blur()
    const frame = input.locator("..")
    const caption = frame.locator("[data-slot=floating-field-label]")
    const measure = () => caption.evaluate((e) => getComputedStyle(e).transform)
    await p.waitForFunction((name) => {
      const label = document.querySelector(
        '[data-ui-demo="' + name + '"] [data-slot=floating-field-label]'
      )
      return label && getComputedStyle(label).transform === "none"
    }, slug)
    await shots(d, slug + "-0")
    await input.focus()
    await pause(90)
    await shots(d, slug + "-mid")
    await pause(450)
    assert.equal(
      await caption.evaluate(
        (e) => new DOMMatrix(getComputedStyle(e).transform).f
      ),
      offset
    )
    await input.dispatchEvent("compositionstart")
    await input.fill("한글 입력이에요")
    await input.dispatchEvent("compositionend", { data: "한글 입력이에요" })
    await input.blur()
    assert.equal(await input.inputValue(), "한글 입력이에요")
    assert.notEqual(await measure(), "none")
    await shots(d, slug + "-end")
    await d.getByRole("button", { name: "입력값 지우기" }).click()
    assert.equal(await input.inputValue(), "")
    assert.ok(await input.evaluate((e) => e.matches(":focus")))
    await input.blur()
    await pause(300)
    assert.equal(await measure(), "none")
  }

  for (const [slug, app] of [
    ["accordion", "box"],
    ["disclosure-group", "list"],
  ]) {
    d = await open(slug)
    const trigger = d.locator("[data-slot=accordion-trigger]").first()
    await trigger.waitFor()
    const item = d.locator("[data-lab-accordion=" + app + "]").first()
    const content = item.locator("[data-slot=accordion-content]")
    if ((await trigger.getAttribute("aria-expanded")) === "true") {
      await trigger.click()
      await pause(320)
    }
    await shots(d, slug + "-0")
    await trigger.press("Enter")
    assert.equal(await trigger.getAttribute("aria-expanded"), "true")
    assert.equal(
      await content.evaluate((e) => getComputedStyle(e).animationDuration),
      "0.3s"
    )
    await pause(125)
    await shots(d, slug + "-mid")
    await pause(245)
    assert.ok((await content.boundingBox()).height > 35)
    await shots(d, slug + "-end")
    const oldHeight = (await content.boundingBox()).height
    const body = content.locator("[data-slot=accordion-body]")
    await body.evaluate((el) =>
      el.append(
        document.createTextNode(" 길어진 설명도 잘리지 않아요.".repeat(12))
      )
    )
    assert.ok(
      (await content.boundingBox()).height > oldHeight,
      "open content must grow naturally"
    )
    await trigger.press("Enter")
    assert.equal(await trigger.getAttribute("aria-expanded"), "false")
    await pause(320)
    await content.waitFor({ state: "hidden" })
  }
  await p.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" })
  await p.evaluate(() => {
    localStorage.theme = "dark"
  })
  d = await open("switch")
  const reduced = d.getByRole("switch").first()
  await reduced.press("Space")
  assert.equal(
    await reduced
      .locator("[data-slot=switch-thumb]")
      .evaluate((e) => getComputedStyle(e).transitionDuration),
    "0s"
  )
  await shots(d, "switch-dark-reduced")
  assert.deepEqual(errors, [])
  console.log(
    "PASS switch geometry/cancellation/reversal, check draw, float box/line/IME/clear, accordion box/list, reduced motion."
  )
} finally {
  await browser.close()
}
