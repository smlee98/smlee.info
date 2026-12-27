import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const out = ".omx/motion-pass/bottom-tab"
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
  const { background, filter } = await lens.evaluate((el) => {
    const style = getComputedStyle(el)
    return { background: style.backgroundImage, filter: style.backdropFilter }
  })
  const stops = [...background.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g)]
  assert.equal(stops.length, 3, background)
  assert.ok(
    stops.every(([, r, g, b]) => r === g && g === b),
    background
  )
  assert.notEqual(filter, "none")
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

try {
  for (const colorScheme of ["light", "dark"]) {
    const { page, nav, sample, button, errors } = await open({
      viewport: { width: 1440, height: 940 },
      colorScheme,
    })
    const lens = nav.locator(lensSelector)
    await assertNeutralLens(lens)
    await sample.screenshot({ path: out + "/rest-" + colorScheme + ".png" })
    const a = await coords(button("홈"))
    const b = await coords(button("저장"))
    // During a drag only the lens moves; navigation remains controlled.
    await page.mouse.move(...a)
    await page.mouse.down()
    await page.mouse.move(...b, { steps: 5 })
    await waitOpacity(page, true)
    await page.waitForFunction((lensSelector) => {
      const lens = document.querySelector(lensSelector)
      const matrix = new DOMMatrixReadOnly(getComputedStyle(lens).transform)
      const next = lens.parentElement.querySelector(
        '[data-bottom-target="save"]'
      )
      return (
        matrix.a > 1.07 &&
        matrix.d < 0.99 &&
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
