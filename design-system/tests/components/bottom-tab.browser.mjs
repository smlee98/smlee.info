import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"

const browser = await launchBrowser()
const out = process.env.SML_REVIEW_DIR
  ? process.env.SML_REVIEW_DIR + "/bottom-tab"
  : ".omx/motion-pass/bottom-tab"
await mkdir(out, { recursive: true })
const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"

async function open(options) {
  const page = await browser.newPage(options)
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.addInitScript(
    (theme) => (localStorage.theme = theme),
    options.colorScheme
  )
  await page.goto(site + "/components?component=scenario-motion", {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  })
  const nav = page.locator('[data-slot="lab-bottom-tab"]')
  const sample = page.locator('[data-lab="BottomTab"]')
  const button = (name) => nav.getByRole("button", { name, exact: true })
  await button("홈").waitFor()
  await sample.evaluate((node) =>
    node.scrollIntoView({ block: "center", behavior: "instant" })
  )
  await button("홈").waitFor()
  return { page, nav, sample, button, errors }
}

const lensSelector = '[data-slot="lab-bottom-lens"]'
const waitOpacity = (page, active) =>
  page.waitForFunction(
    ({ active, lensSelector }) => {
      const lens = document.querySelector(lensSelector)
      if (!lens) return false
      const opacity = Number(getComputedStyle(lens).opacity)
      return active ? opacity > 0.4 : opacity < 0.01
    },
    { active, lensSelector }
  )
async function assertNeutralLens(lens) {
  const { fill, shadow, pointerEvents, hidden } = await lens.evaluate((el) => {
    const style = getComputedStyle(el)
    return {
      fill: style.backgroundColor,
      shadow: style.boxShadow,
      pointerEvents: style.pointerEvents,
      hidden: el.getAttribute("aria-hidden"),
    }
  })
  const [r, g, b, alpha] = fill.match(/[\d.]+/g).map(Number)
  assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 25 && alpha <= 0.12, fill)
  assert.notEqual(shadow, "none")
  assert.equal(pointerEvents, "none")
  assert.equal(hidden, "true")
}
async function selected(nav, label) {
  assert.equal(await nav.locator("[aria-current=page]").innerText(), label)
}
async function coords(button) {
  const box = await button.boundingBox()
  return [box.x + box.width / 2, box.y + box.height / 2]
}

async function assertAligned(nav) {
  await nav.page().waitForFunction(() => {
    const node = document.querySelector('[data-slot="lab-bottom-tab"]')
    const a = node.querySelector("[aria-current=page]").getBoundingClientRect()
    const b = node.querySelector("[aria-hidden=true]").getBoundingClientRect()
    return Math.abs(a.x + a.width / 2 - b.x - b.width / 2) <= 1
  })
}

async function assertShortTap(button, lens) {
  const height = (await lens.boundingBox()).height
  await button.click()
  await selected(lens.locator(".."), "검색")
  const grab = await lens.evaluate(async (el, height) => {
    const rail = el.parentElement
    const cell = rail.querySelector("[aria-current]")
    const box = cell.getBoundingClientRect()
    const left = () => parseFloat(rail.style.getPropertyValue("--tab-x"))
    const send = (type, dx) =>
      cell.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 87,
          isPrimary: true,
          clientX: box.left + box.width / 2 + dx,
          clientY: box.top + box.height / 2,
        })
      )
    const start = performance.now()
    while (performance.now() - start < 180) {
      await new Promise(requestAnimationFrame)
      if (el.getBoundingClientRect().height <= height + 4) continue
      const anchor = left()
      send("pointerdown", 0)
      await new Promise((resolve) => setTimeout(resolve, 200))
      const held = left()
      send("pointermove", 5)
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      const moved = left()
      send("pointercancel", 5)
      return { anchor, held, moved }
    }
    throw new Error("Short tap did not lift the lens after selection")
  }, height)
  assert.ok(Math.abs(grab.held - grab.anchor) < 0.1)
  assert.ok(Math.abs(grab.moved - grab.anchor - 5) < 0.1)
  await waitOpacity(lens.page(), false)
  await selected(lens.locator(".."), "검색")
  await button.press("Home")
  await selected(lens.locator(".."), "홈")
  await waitOpacity(lens.page(), false)
  await assertAligned(lens.locator("../.."))
}

async function assertOffsetDrag(rail) {
  const page = rail.page()
  for (const scale of [1, 1.5]) {
    const [start, y, center] = await rail.evaluate((el, scale) => {
      el.style.transform = `scale(${scale})`
      const cell = el.querySelector("[aria-current]").getBoundingClientRect()
      return [
        cell.right - 2 * scale,
        cell.top + cell.height / 2,
        cell.x + cell.width / 2,
      ]
    }, scale)
    await page.mouse.move(start, y)
    await page.mouse.down()
    await page.mouse.move(start + 5 * scale, y)
    await waitOpacity(page, true)
    await page.waitForTimeout(100)
    const actual = await rail.locator(lensSelector).evaluate((el) => {
      const box = el.getBoundingClientRect()
      return box.x + box.width / 2
    })
    await page.mouse.up()
    await waitOpacity(page, false)
    await selected(rail, "홈")
    assert.ok(
      Math.abs(actual - center - 5 * scale) <= 1,
      `grab offset at ${scale}x: ${actual - center}px`
    )
    await assertAligned(rail)
  }
  await rail.evaluate((el) => el.style.removeProperty("transform"))
}

async function assertFlick(rail) {
  const cases = [
    { from: 0, steps: [15, 30], age: 16, expected: 1 },
    { from: 1, steps: [-15, -30], age: 16, expected: 0 },
    { from: 0, steps: [15, 30], age: 72, expected: 0 },
    { from: 0, steps: [15, 30], age: 160, expected: 0 },
    { from: 0, steps: [6.6, 13.2], age: 16, expected: 0 },
    { from: 0, steps: [18.5, 37], age: 160, expected: 1 },
    { from: 0, steps: [23, 45, 30], age: 16, expected: 0 },
  ]
  for (const { from, steps, age, expected } of cases) {
    const buttons = rail.locator("[data-bottom-target]")
    await buttons.nth(from).press("Enter")
    await assertAligned(rail.locator(".."))
    const result = await rail.evaluate(
      (el, { from, steps, age }) => {
        const cells = [...el.querySelectorAll("button")]
        const box = cells[from].getBoundingClientRect()
        const current = () =>
          cells.findIndex((cell) => cell.hasAttribute("aria-current"))
        const send = (type, offset, time) => {
          const event = new PointerEvent(type, {
            bubbles: true,
            pointerId: 92,
            isPrimary: true,
            clientX: box.x + box.width / 2 + offset,
            clientY: box.y + box.height / 2,
          })
          Object.defineProperty(event, "timeStamp", { value: time })
          cells[from].dispatchEvent(event)
        }
        // Give the last reversal a slower sample than the initial throw.
        send("pointerdown", 0, 0)
        const times = [5, 10, 42]
        steps.forEach((step, i) => send("pointermove", step, times[i]))
        const held = current()
        send("pointerup", steps.at(-1), times[steps.length - 1] + age)
        return held
      },
      { from, steps, age }
    )
    assert.equal(result, from, "drag only previews the destination")
    await selected(rail, await buttons.nth(expected).innerText())
    await waitOpacity(rail.page(), false)
    await assertAligned(rail.locator(".."))
  }
}

async function assertDragShape(rail) {
  const samples = await rail.evaluate(async (el, selector) => {
    const lens = el.querySelector(selector)
    const home = el.querySelector("[aria-current]")
    const cell = home.getBoundingClientRect()
    const start = cell.left + cell.width / 2
    const send = (type, dx) =>
      home.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 42,
          isPrimary: true,
          clientX: start + dx,
          clientY: cell.y + cell.height / 2,
        })
      )
    const frame = () => new Promise(requestAnimationFrame)
    const read = () => {
      const box = lens.getBoundingClientRect()
      return {
        x: box.left + box.width / 2 - start,
        width: box.width / cell.width,
        height: box.height,
        selected: home.hasAttribute("aria-current"),
      }
    }
    send("pointerdown", 0)
    const deadline = performance.now() + 1500
    while (read().width < 1.295 && performance.now() < deadline) await frame()
    const held = read()
    const travel = async (direction) => {
      const frames = []
      for (let i = 1; i <= 13; i++) {
        const dx = direction > 0 ? 5 * i : 65 - 5 * i
        const before = read()
        send("pointermove", dx)
        const jump = read().width - before.width
        await frame()
        frames.push({ ...read(), dx, jump })
      }
      return frames
    }
    const forward = await travel(1)
    const reverse = await travel(-1)
    const stop = performance.now()
    const idle = []
    while (performance.now() - stop < 300) {
      await frame()
      idle.push(read())
    }
    send("pointerup", 0)
    return { held, forward, reverse, idle }
  }, lensSelector)
  const { held, forward, reverse, idle } = samples
  const moving = [...forward, ...reverse]
  const peak = Math.max(...moving.map((f) => f.width))
  const stopped = idle.at(-1)
  assert.ok(held.width >= 1.295 && held.width < 1.31)
  assert.ok(peak > held.width + 0.01, "steady movement should stretch the lens")
  assert.ok(
    forward.filter((f) => f.width > held.width + 0.005).length >= 3,
    "stretch should persist across multiple frames"
  )
  assert.ok(moving.some((f) => f.height < held.height - 0.1))
  assert.ok(moving.every((f) => Math.abs(f.x - f.dx) <= 1))
  assert.ok(
    moving.every((f) => Math.abs(f.jump) < 0.01),
    "shape jumped on pointer input"
  )
  assert.ok(reverse[0].width > held.width + 0.005, "reversal lost the stretch")
  assert.ok(idle.every((f) => Math.abs(f.x) <= 1 && f.height > 57))
  assert.ok(
    stopped.width < peak - 0.005 && Math.abs(stopped.width - held.width) < 0.01
  )
  assert.ok([...moving, ...idle].every((f) => f.selected))
  await selected(rail, "홈")
  await waitOpacity(rail.page(), false)
}

try {
  for (const colorScheme of ["light", "dark"]) {
    const { page, nav, sample, button, errors } = await open({
      viewport: { width: 1440, height: 940 },
      colorScheme,
    })
    const lens = nav.locator(lensSelector)
    await assertNeutralLens(lens)
    await sample.screenshot({ path: out + "/rest-" + colorScheme + ".png" })
    if (colorScheme === "light") {
      const rail = lens.locator("..")
      await assertFlick(rail)
      await assertOffsetDrag(rail)
      await assertDragShape(rail)
      await assertShortTap(button("검색"), lens)
    }
    const a = await coords(button("홈"))
    const b = await coords(button("저장"))
    // During a drag only the lens moves; navigation remains controlled.
    await page.mouse.move(...a)
    await page.mouse.down()
    await waitOpacity(page, true)
    await selected(nav, "홈")
    await page.mouse.move(...b, { steps: 5 })
    await waitOpacity(page, true)
    await page.waitForFunction((lensSelector) => {
      const lens = document.querySelector(lensSelector)
      const box = lens.getBoundingClientRect()
      const radius = parseFloat(getComputedStyle(lens).borderTopLeftRadius)
      const next = lens.parentElement.querySelector(
        '[data-bottom-target="save"]'
      )
      return (
        box.width > next.offsetWidth * 1.1 &&
        box.height > next.offsetHeight &&
        Math.abs(radius - box.height / 2) < 0.05 &&
        Number(next.style.getPropertyValue("--nav-lens-emphasis")) > 0.08
      )
    }, lensSelector)
    await selected(nav, "홈")
    await sample.screenshot({ path: out + "/drag-" + colorScheme + ".png" })
    await page.mouse.up()
    await selected(nav, "저장")
    await waitOpacity(page, false)
    await assertAligned(nav)
    await sample.screenshot({ path: out + "/settled-" + colorScheme + ".png" })

    // A pointer cancel must not commit the tentative selection.
    await page.mouse.move(...b)
    await page.mouse.down()
    await page.mouse.move(...a, { steps: 4 })
    const rail = lens.locator("..")
    await rail.evaluate((el) =>
      el.dispatchEvent(
        new PointerEvent("pointercancel", {
          bubbles: true,
          pointerId: 1,
          isPrimary: true,
        })
      )
    )
    await page.mouse.up()
    await waitOpacity(page, false)
    await selected(nav, "저장")

    await page.mouse.move(...b)
    await page.mouse.down()
    await page.mouse.move(...a, { steps: 5 })
    await page.mouse.move(...b, { steps: 5 })
    await page.mouse.up()
    await selected(nav, "저장")
    await waitOpacity(page, false)
    await assertAligned(nav)
    // The final sample may be delivered only with pointerup.
    const profile = await coords(button("설정"))
    await rail.evaluate(
      (el, [start, end]) => {
        const send = (type, x) =>
          el.dispatchEvent(
            new PointerEvent(type, {
              pointerId: 31,
              bubbles: true,
              isPrimary: true,
              clientX: x,
              clientY: start[1],
            })
          )
        send("pointerdown", start[0])
        send("pointermove", start[0] - 12)
        send("pointerup", end[0])
      },
      [b, profile]
    )
    await selected(nav, "설정")
    await waitOpacity(page, false)
    await rail.evaluate((el) => (el.dir = "rtl"))
    const rtlStart = await coords(button("설정"))
    const rtlEnd = await coords(button("홈"))
    await page.mouse.move(...rtlStart)
    await page.mouse.down()
    await page.mouse.move(...rtlEnd, { steps: 6 })
    await selected(nav, "설정")
    await page.mouse.up()
    await selected(nav, "홈")
    await waitOpacity(page, false)
    await assertAligned(nav)
    await rail.evaluate((el) => el.removeAttribute("dir"))
    await button("설정").click()
    await button("홈").press("Space")
    await button("검색").press("Enter")
    await selected(nav, "검색")
    await waitOpacity(page, false)
    await assertAligned(nav)
    await nav.evaluate((node) => {
      node.style.maxWidth = "196px"
    })
    await assertAligned(nav)
    if (colorScheme === "light") {
      await page.getByRole("switch", { name: "동작 줄이기" }).click()
      await button("설정").press("Enter")
      await selected(nav, "설정")
      assert.equal(
        await lens.evaluate((el) => getComputedStyle(el).opacity),
        "0"
      )
      await assertAligned(nav)
    }
    await page.emulateMedia({ forcedColors: "active" })
    const mark = (name) =>
      button(name).evaluate((node) => {
        const style = getComputedStyle(node)
        return [style.outlineStyle, style.outlineWidth, style.outlineOffset]
      })
    await button("홈").click()
    await selected(nav, "홈")
    assert.deepEqual(await mark("홈"), ["solid", "2px", "-2px"])
    await button("검색").press("Enter")
    await selected(nav, "검색")
    assert.deepEqual(await mark("검색"), ["double", "4px", "-4px"])
    assert.notEqual((await mark("홈"))[0], "solid")
    assert.deepEqual(errors, [])
    await page.close()
  }

  for (const [colorScheme, reducedMotion] of [
    ["light", "no-preference"],
    ["dark", "no-preference"],
    ["dark", "reduce"],
  ]) {
    const { page, nav, sample, button, errors } = await open({
      viewport: { width: 360, height: 940 },
      colorScheme,
      hasTouch: true,
      isMobile: true,
      reducedMotion,
    })
    await button("검색").tap()
    await selected(nav, "검색")
    await waitOpacity(page, false)
    const a = await coords(button("검색"))
    const b = await coords(button("설정"))
    const session = await page.context().newCDPSession(page)
    const dispatch = (type, x, y) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      })
    await dispatch("touchStart", ...a)
    await dispatch("touchMove", Math.round((a[0] + b[0]) / 2), a[1])
    await dispatch("touchMove", ...b)
    if (reducedMotion === "reduce") {
      assert.equal(
        await nav
          .locator(lensSelector)
          .evaluate((el) => getComputedStyle(el).opacity),
        "0"
      )
      await assertAligned(nav)
    } else {
      await waitOpacity(page, true)
      await assertNeutralLens(nav.locator(lensSelector))
      await sample.screenshot({
        path: out + "/mobile-drag-" + colorScheme + ".png",
      })
    }
    await selected(nav, "검색")
    await dispatch("touchEnd")
    await button("설정")
      .and(nav.locator("[aria-current=page]"))
      .waitFor({ timeout: 3000 })
    await selected(nav, "설정")
    await waitOpacity(page, false)
    await assertAligned(nav)

    // Vertical gestures on the control should scroll the page as usual.
    const before = await page.evaluate(() => scrollY)
    await dispatch("touchStart", ...b)
    for (const dy of [12, 30, 75, 120])
      await dispatch("touchMove", b[0], b[1] - dy)
    await dispatch("touchEnd")
    await page.waitForFunction((y) => scrollY > y + 20, before)
    await selected(nav, "설정")
    await sample.screenshot({
      path: out + "/mobile-" + colorScheme + "-" + reducedMotion + ".png",
    })
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log(
    "PASS BottomTab: neutral light/dark glass, lens lift and icon proximity; drag commit/cancel; keyboard; dynamic width; touch and vertical scrolling; reduced motion"
  )
} finally {
  await browser.close()
}
