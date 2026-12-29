import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const url =
  (process.env.SITE_URL ?? "http://127.0.0.1:3174") +
  "/components?component=scenario-feedback"
const out = ".omx/motion-pass/feedback-phase"
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})

function near(actual, expected, label, tolerance = 0.02) {
  assert.ok(
    Math.abs(actual - expected) < tolerance,
    label + ": expected " + expected + ", got " + actual
  )
}

async function orbitAt(orbit, time) {
  return orbit.evaluate(async (node, time) => {
    const animations = node.getAnimations({ subtree: true })
    for (const animation of animations) animation.pause()
    await Promise.all(animations.map((animation) => animation.ready))
    for (const animation of animations) animation.currentTime = time
    const dots = Array.from(node.children, (dot) => {
      const style = getComputedStyle(dot)
      const matrix = new DOMMatrixReadOnly(style.transform)
      return {
        radius: Math.hypot(matrix.e, matrix.f),
        opacity: Number(style.opacity),
      }
    })
    return { rotation: parseFloat(getComputedStyle(node).rotate), dots }
  }, time)
}

async function searchAt(loader, time) {
  return loader.evaluate(async (node, time) => {
    const animations = node.getAnimations({ subtree: true })
    for (const animation of animations) animation.pause()
    await Promise.all(animations.map((animation) => animation.ready))
    for (const animation of animations) animation.currentTime = time
    const lines = Array.from(node.querySelectorAll("[pathLength='1']"))
    return {
      lengths: lines.map(
        (path) => 1 - parseFloat(getComputedStyle(path).strokeDashoffset)
      ),
      opacity: Number(getComputedStyle(lines[0].parentElement).opacity),
    }
  }, time)
}

async function visibleDigits(slot) {
  return slot.evaluate((node) => {
    return Array.from(node.querySelector("[aria-hidden=true]").children)
      .map((cell) => {
        const track = cell.querySelector("[data-slot=lab-slot-track]")
        if (!track) return cell.textContent
        const bounds = cell.getBoundingClientRect()
        const middle = (bounds.bottom + bounds.top) / 2
        return (
          Array.from(track.children).find((digit) => {
            const rect = digit.getBoundingClientRect()
            return rect.top <= middle && middle < rect.bottom
          })?.textContent ?? "?"
        )
      })
      .join("")
  })
}

try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 950 },
    colorScheme: "light",
    reducedMotion: "no-preference",
  })
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 })
  const tile = (name) => page.locator('[data-lab="' + name + '"]')

  for (const name of ["CheckRing", "CheckPop"]) {
    const root = tile(name)
    await root.getByRole("button").click()
    const frames = await root
      .locator("[data-slot=lab-check-result]")
      .evaluate(async (svg) => {
        const animations = svg.getAnimations({ subtree: true })
        const timing = (slot) => {
          const el = slot
            ? svg.querySelector("[data-slot=lab-check-" + slot + "]")
            : svg
          return el.getAnimations().map((a) => {
            const { delay, duration } = a.effect.getTiming()
            return [delay, duration]
          })
        }
        const times = {
          container: timing(),
          line: timing("line"),
          plate: timing("plate"),
          body: timing("body"),
        }
        if (svg.dataset.variant === "ring") times.outline = timing("outline")
        for (const animation of animations) animation.pause()
        await Promise.all(animations.map((animation) => animation.ready))
        const style = (part) =>
          getComputedStyle(
            svg.querySelector("[data-slot=lab-check-" + part + "]")
          )
        const samples = [300, 330, 490, 500, 570, 645, 725, 800, 900].map(
          (time) => {
            for (const animation of animations) animation.currentTime = time
            return {
              stroke: svg.querySelector("[data-slot=lab-check-outline]")
                ? Number(style("outline").opacity)
                : null,
              fill: Number(style("plate").opacity),
              check: parseFloat(style("line").strokeDashoffset),
              scale: new DOMMatrixReadOnly(style("body").transform).a,
            }
          }
        )
        return { samples, times }
      })
    const [draw, peak, start, blend, handoff, ringMid, popMid, end, popEnd] =
      frames.samples
    if (name === "CheckRing") {
      assert.deepEqual(frames.times.container, [[0, 800]])
      assert.deepEqual(frames.times.outline, [
        [0, 460],
        [450, 100],
      ])
      assert.deepEqual(frames.times.plate, [[390, 160]])
      assert.deepEqual(frames.times.line, [[490, 310]])
      assert.equal(draw.stroke, 1)
      assert.equal(draw.fill, 0)
      assert.equal(handoff.stroke, 0)
      assert.equal(handoff.fill, 1)
      near(start.check, 1.045, "ring check start")
      near(blend.stroke, 0.5, "outline fades as the check starts")
      assert.ok(blend.fill > 0.5 && blend.fill < 1)
      near(ringMid.check, 0.5225, "ring check halfway")
      near(end.check, 0, "ring check end")
    } else {
      assert.deepEqual(frames.times.body, [[0, 600]])
      assert.deepEqual(frames.times.line, [[550, 350]])
      assert.equal(draw.stroke, null)
      near(peak.scale, 1.15, "pop peak")
      near(popMid.check, 0.5225, "pop check halfway")
      near(popEnd.check, 0, "pop check end")
    }
    console.log(name + ": plate, stroke and check timing verified")
  }

  const radial = tile("RadialDotLoader")
  const orbit = radial.locator("[data-slot=lab-orbit]")
  await orbit.waitFor()
  for (const [time, angle, radius, opacity] of [
    [240, 0, 0, 1],
    [816, null, 18, 0.5],
    [1368, 180, 18, null],
    [1440, null, 18, 1],
    [2016, 360, null, null],
    [2304, 360, 0, 1],
  ]) {
    const sample = await orbitAt(orbit, time)
    assert.equal(sample.dots.length, 8)
    if (angle !== null)
      near(sample.rotation, angle, "orbit rotation at " + time)
    for (const dot of sample.dots) {
      if (radius !== null) near(dot.radius, radius, "orbit radius at " + time)
      if (opacity !== null)
        near(dot.opacity, opacity, "orbit opacity at " + time)
    }
  }
  const spreading = await orbitAt(orbit, 360)
  assert.ok(spreading.dots[0].radius > 0 && spreading.dots[0].radius < 18)
  await orbitAt(orbit, 1368)
  await radial.screenshot({ path: out + "/radial-mid.png" })
  console.log("RadialDotLoader: spread / midpoint turn / collapse verified")

  const search = tile("SearchLoader")
  const loader = search.getByRole("status", { name: "검색하는 중" })
  for (const [time, expected, opacity] of [
    [0, [0, 0, 0], 1],
    [175, [0.5, 0, 0], 1],
    [425, [1, 0.5, 0], 1],
    [675, [1, 1, 0.5], 1],
    [850, [1, 1, 1], 1],
    [2380, [1, 1, 1], 0.5],
    [2520, [1, 1, 1], 0],
  ]) {
    const sample = await searchAt(loader, time)
    expected.forEach((fraction, index) =>
      near(
        sample.lengths[index],
        fraction,
        "search line " + (index + 1) + " at " + time
      )
    )
    near(sample.opacity, opacity, "search fade at " + time)
  }
  await searchAt(loader, 675)
  await search.screenshot({ path: out + "/search-mid.png" })
  console.log(
    "SearchLoader: normalized draw length, 250ms stagger and fade verified"
  )

  const number = tile("NumberSlot")
  const slot = number.locator("[data-slot=lab-number-slot]")
  const change = number.getByRole("button", { name: "값 바꾸기" })
  const reset = number.getByRole("button", { name: "다시 시작" })
  async function assertReadout(expected) {
    assert.equal((await slot.ariaSnapshot()).trim(), "- text: " + expected)
  }
  async function seekReels(time) {
    await slot.evaluate(async (node, time) => {
      const animations = node.getAnimations({ subtree: true })
      for (const animation of animations) animation.pause()
      await Promise.all(animations.map((animation) => animation.ready))
      for (const animation of animations) animation.currentTime = time
    }, time)
  }
  await change.press("Space")
  await assertReadout("9,999")
  assert.deepEqual(
    await slot.evaluate((node) =>
      node
        .getAnimations({ subtree: true })
        .map((animation) => animation.effect.getTiming().duration)
    ),
    [1400, 1700, 2000, 2300],
    "reels settle in digit order"
  )
  await seekReels(200)
  assert.notEqual(await visibleDigits(slot), "9,999", "reel still in transit")
  await number.screenshot({ path: out + "/slot-mid.png" })
  await reset.press("Space")
  await assertReadout("1,000")
  await page.waitForFunction(() => {
    const slot = document.querySelector("[data-slot=lab-number-slot]")
    return slot && slot.getAnimations({ subtree: true }).length === 0
  })
  assert.equal(await visibleDigits(slot), "1,000")
  await number.screenshot({ path: out + "/slot-settled.png" })

  await page.emulateMedia({ reducedMotion: "reduce" })
  await change.press("Space")
  await assertReadout("9,999")
  assert.equal(await visibleDigits(slot), "9,999")
  assert.equal(
    await slot.evaluate((node) => node.getAnimations({ subtree: true }).length),
    0
  )
  console.log(
    "NumberSlot: intermediate and interrupted reels, final digits and AX readout verified"
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
