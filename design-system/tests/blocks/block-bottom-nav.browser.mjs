import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const browser = await launchBrowser()
const failures = []
const nav = '[data-slot="site-bottom-nav"]'
const button = (root, name) => root.getByRole("button", { name, exact: true })
const focused = (control) =>
  control.and(control.page().locator(":focus")).waitFor()

async function open(page, slug) {
  await page.goto(site + "/components/blocks/" + slug, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  })
  const stage = page.locator(".block-canvas > .showcase-detail")
  await stage.locator("[data-block-preview]").waitFor()
  await page.evaluate(() => document.fonts.ready)
  // Start at the same preview position as the original mobile audit.
  await stage.evaluate((node) => {
    if (node.getBoundingClientRect().bottom > innerHeight - 10) {
      node.scrollIntoView({
        block: node.offsetHeight > innerHeight - 120 ? "start" : "center",
        behavior: "instant",
      })
    }
    if (node.getBoundingClientRect().top < 70) scrollBy(0, -95)
  })
  return stage
}

async function measure(control, label) {
  const result = await control.evaluate(async (node, selector) => {
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    )
    const rect = node.getBoundingClientRect()
    const bar = document.querySelector(selector).getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const points = [rect.top + 2, rect.top + rect.height / 2, rect.bottom - 2]
    const samples = points.map((y) => [x, y])
    for (const edge of [rect.left + 5, rect.right - 5]) {
      samples.push([edge, rect.top + 5], [edge, rect.bottom - 5])
    }
    const hits = samples.map(([x, y]) => {
      const hit = document.elementFromPoint(x, y)
      return node.contains(hit)
        ? "button"
        : hit?.closest(selector)
          ? "navigation"
          : "outside"
    })
    return {
      x,
      points,
      hits,
      samples,
      disabled: node.disabled,
      scrollY,
      top: rect.top,
      bottom: rect.bottom,
      navTop: bar.width ? bar.top : innerHeight,
      focusVisible: node.matches(":focus-visible"),
      overlap: bar.width
        ? Math.max(
            0,
            Math.min(rect.bottom, bar.bottom) - Math.max(rect.top, bar.top)
          )
        : 0,
    }
  }, nav)
  console.log(label, JSON.stringify(result))
  if (
    result.disabled ||
    result.overlap ||
    result.hits.some((hit) => hit !== "button")
  )
    failures.push(label)
  return result
}

async function check(page, slug, mobile, name) {
  const booking = slug === "booking"
  const label = name + " " + slug
  const activate = (control) => (mobile ? control.tap() : control.click())
  const stage = await open(page, slug)
  const action = button(stage, booking ? "시간 확정하기" : "인증하기")
  const address = stage.getByRole("textbox", { name: "새 이메일" })
  const time = (name) => stage.getByRole("radio", { name, exact: true })
  const day = (date) => stage.locator('[data-day="2027-01-' + date + '"]')
  const select = async () => {
    if (booking) {
      await activate(day(14))
      await activate(time("10:00"))
      await stage.getByText("10:00 시작 · 30분 · 한국 시간").waitFor()
    } else {
      await activate(button(stage, "이메일 추가"))
      await focused(address)
    }
  }
  await select()
  const initial = await measure(action, label + " initial")
  if (initial.overlap || initial.hits.some((hit) => hit !== "button")) return
  for (const index of [0, 1, 2]) {
    if (index) {
      await activate(button(stage, booking ? "다시 선택" : "취소"))
      await select()
    }
    if (!booking) {
      await address.fill(
        index === 0
          ? ""
          : index === 1
            ? "seoa@example.com"
            : "new.profile@example.com"
      )
    }
    const result = await measure(action, label + " point " + index)
    if (mobile) await page.touchscreen.tap(result.x, result.points[index])
    else await page.mouse.click(result.x, result.points[index])
    if (booking) {
      await focused(
        stage.getByRole("heading", { name: "예약 시간을 선택했어요" })
      )
      assert.equal(await stage.getByText(/1월 14일.*10:00/).count(), 1)
      await stage
        .getByText("30분 · 한국 시간 · 회의실 A", { exact: true })
        .waitFor()
    } else if (index < 2) {
      await stage
        .getByText(
          index ? "이미 등록된 이메일이에요." : "이메일 주소를 확인해 주세요."
        )
        .waitFor()
      await focused(address)
    } else {
      await focused(stage.getByRole("textbox", { name: "인증 코드" }))
    }
  }
  if (booking) {
    await activate(button(stage, "다시 선택"))
    await activate(day(13))
    assert.ok(await time("10:00 마감").isDisabled())
    assert.ok(await action.isDisabled())
    await activate(time("11:30"))
    await time("11:30").press("Tab")
  } else {
    await activate(button(stage, "취소"))
    await focused(button(stage, "이메일 추가"))
    await select()
    await address.press("Tab")
    await page.keyboard.press("Tab")
  }
  await focused(action)
  const keyboard = await measure(action, label + " keyboard")
  assert.ok(keyboard.focusVisible)
  await page.keyboard.press("Enter")
  if (booking)
    await focused(
      stage.getByRole("heading", { name: "예약 시간을 선택했어요" })
    )
  else await focused(address)
  if (!booking && mobile) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
    await page.waitForTimeout(250)
    assert.equal(await page.evaluate(() => window.scrollY), 0)
  }
  await activate(button(page, "목록으로"))
  await focused(
    page.locator('[data-showcase-item="block-' + slug + '"] .showcase-caption')
  )
}

async function checkSearch(page) {
  const search = page.locator(nav).getByRole("button", { name: "사이트 검색" })
  await search.tap()
  await page.getByRole("dialog").waitFor()
  await page.keyboard.press("Escape")
  await page.getByRole("dialog").waitFor({ state: "hidden" })
  await search.waitFor()
}

try {
  for (const width of [390, 320, 639, 640, 1440]) {
    for (const colorScheme of ["light", "dark"]) {
      const mobile = width < 640
      const page = await browser.newPage({
        viewport: { width, height: mobile ? 844 : 900 },
        isMobile: mobile,
        hasTouch: mobile,
        colorScheme,
      })
      page.setDefaultTimeout(12000)
      page.on("pageerror", (error) => failures.push(error.message))
      await page.addInitScript((theme) => {
        localStorage.theme = theme
      }, colorScheme)
      for (const slug of ["booking", "contacts"]) {
        await check(page, slug, mobile, width + " " + colorScheme)
      }
      if (mobile) {
        await checkSearch(page)
        const stage = await open(page, "sign-in")
        await checkSearch(page)
        await stage.locator('input[type="email"]').tap()
        await measure(
          button(stage, "로그인하기"),
          width + " " + colorScheme + " sign-in"
        )
        assert.ok(
          await page
            .locator(".block-viewport")
            .evaluate(
              (node) =>
                node.scrollHeight <= node.clientHeight && node.scrollTop === 0
            )
        )
      } else {
        assert.equal(await page.locator(nav).isVisible(), false)
      }
      await page.close()
    }
  }
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
}
