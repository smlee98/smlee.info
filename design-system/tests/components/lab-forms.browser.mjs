import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"
import { homedir } from "node:os"
import { join } from "node:path"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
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
async function assertStaticThumb(control) {
  const [lift, width, height] = await control.evaluate((el) => {
    const rect = el
      .querySelector("[data-slot=switch-thumb]")
      .getBoundingClientRect()
    return [
      Number(getComputedStyle(el).getPropertyValue("--switch-lift")),
      rect.width,
      rect.height,
    ]
  })
  assert.equal(lift, 0)
  assert.ok(Math.abs(width - 24.6) < 0.05 && Math.abs(height - 24.6) < 0.05)
}
async function assertSwitchMotion(control) {
  const frames = await control.evaluate(async (el) => {
    const thumb = el.querySelector("[data-slot=switch-thumb]")
    const track = el.getBoundingClientRect()
    const send = (type, dx) =>
      el.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 37,
          bubbles: true,
          isPrimary: true,
          clientX: track.left + track.width / 2 + dx,
          clientY: track.top + track.height / 2,
        })
      )
    const read = () => {
      const box = thumb.getBoundingClientRect()
      return {
        x: box.left + box.width / 2 - track.left,
        width: box.width,
        checked: el.getAttribute("aria-checked"),
        color: getComputedStyle(el).backgroundColor,
      }
    }
    const hold = async (ms) => {
      const start = performance.now()
      while (performance.now() - start < ms)
        await new Promise(requestAnimationFrame)
      return read()
    }
    const rest = read()
    send("pointerdown", 0)
    const held = await hold(350)
    send("pointermove", 15)
    const halfway = await hold(60)
    const stopped = await hold(300)
    send("pointermove", 5)
    const reversed = await hold(60)
    send("pointercancel", 5)
    const cancelled = await hold(500)
    return { rest, held, halfway, stopped, reversed, cancelled }
  })
  const { rest, held, halfway, stopped, reversed, cancelled } = frames
  assert.ok(held.width > rest.width + 3)
  assert.ok(halfway.x > 26 && halfway.x < 37)
  assert.notEqual(halfway.color, rest.color)
  assert.ok(
    Math.abs(stopped.x - halfway.x) < 1 && stopped.width > rest.width + 3
  )
  assert.ok(reversed.x < stopped.x - 5)
  assert.ok(
    Math.abs(cancelled.x - rest.x) < 0.5 &&
      Math.abs(cancelled.width - rest.width) < 0.5
  )
  assert.ok(Object.values(frames).every((f) => f.checked === "false"))

  await control.click()
  assert.equal(await control.getAttribute("aria-checked"), "true")
  const regrab = await control.evaluate(async (el, width) => {
    const thumb = el.querySelector("[data-slot=switch-thumb]")
    const track = el.getBoundingClientRect()
    const position = () =>
      Number(el.style.getPropertyValue("--switch-position"))
    const send = (type, offset) =>
      el.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          isPrimary: true,
          pointerId: 88,
          clientX: track.x + track.width / 2 + offset,
          clientY: track.y + track.height / 2,
        })
      )
    const start = performance.now()
    while (performance.now() - start < 160) {
      await new Promise(requestAnimationFrame)
      if (thumb.getBoundingClientRect().width <= width + 2) continue
      const anchor = position()
      send("pointerdown", 0)
      await new Promise((resolve) => setTimeout(resolve, 200))
      const held = position()
      send("pointermove", 5)
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      const moved = position()
      send("pointercancel", 5)
      return { anchor, held, moved, travel: track.width - track.height }
    }
    throw new Error("Short tap did not lift the thumb after selection")
  }, rest.width)
  assert.ok(Math.abs(regrab.held - regrab.anchor) < 0.001)
  const expected = Math.min(1, regrab.anchor + 5 / regrab.travel)
  assert.ok(Math.abs(regrab.moved - expected) < 0.001)
  assert.equal(await control.getAttribute("aria-checked"), "true")
  await control.locator("..").click({ position: { x: 5, y: 10 } })
  assert.equal(await control.getAttribute("aria-checked"), "false")
}

try {
  let d = await open("switch")
  const toggle = d.getByRole("switch", { name: "새 댓글 알림" })
  const thumb = toggle.locator("[data-slot=switch-thumb]")
  await thumb.waitFor()
  const read = () =>
    thumb.evaluate((e) => {
      const t = e.getBoundingClientRect()
      const track = e.parentElement.getBoundingClientRect()
      return {
        x: t.x - track.x,
        w: t.width,
        h: t.height,
        width: track.width,
        height: track.height,
      }
    })
  const rest = await read()
  assert.deepEqual([rest.width, rest.height], [52, 30])
  assert.ok(Math.abs(rest.w - 24.6) < 0.1)
  assert.ok(Math.abs(rest.x + rest.w / 2 - 37) < 0.1)
  await shots(d, "switch-0")
  await assertSwitchMotion(d.getByRole("switch", { name: "이메일 요약" }))
  await toggle.hover()
  await p.mouse.down()
  await pause(220)
  const held = await read()
  assert.ok(held.w > rest.w + 3 && held.h > rest.h + 1)
  assert.ok(held.x + held.w <= held.width)
  await shots(d, "switch-held")
  await p.mouse.move(4, 4)
  await p.mouse.up()
  assert.equal(await toggle.getAttribute("aria-checked"), "true")
  const box = await toggle.boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x - 19, y, { steps: 5 })
  assert.equal(await toggle.getAttribute("aria-checked"), "true")
  await p.mouse.move(x, y, { steps: 5 })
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
  const end = await read()
  assert.ok(Math.abs(end.x - rest.x) < 0.2 && Math.abs(end.w - rest.w) < 0.2)
  await shots(d, "switch-end")
  await toggle.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const send = (type, offset) =>
      el.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 23,
          bubbles: true,
          isPrimary: true,
          clientX: box.left + box.width / 2 + offset,
          clientY: box.top + box.height / 2,
        })
      )
    send("pointerdown", 0)
    send("pointermove", -19)
    send("pointerup", 0)
  })
  assert.equal(await toggle.getAttribute("aria-checked"), "true")
  await p.getByRole("switch", { name: "동작 줄이기" }).click()
  await toggle.press("Space")
  await assertStaticThumb(toggle)
  await p.getByRole("switch", { name: "동작 줄이기" }).click()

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
  await assertStaticThumb(reduced)
  await shots(d, "switch-dark-reduced")
  assert.deepEqual(errors, [])
  console.log(
    "PASS switch geometry/cancellation/reversal, check draw, float box/line/IME/clear, accordion box/list, reduced motion."
  )
} finally {
  await browser.close()
}
