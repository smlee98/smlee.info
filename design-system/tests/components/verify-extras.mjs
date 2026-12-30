import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const browser = await launchBrowser()
const page = await browser.newPage({
  viewport: { width: 1440, height: 950 },
  permissions: ["clipboard-read", "clipboard-write"],
})
page.setDefaultTimeout(6500)
const errors = []
page.on("pageerror", (error) => errors.push(error.message))

const choose = async (demo, label, text) => {
  await demo.getByRole("combobox", { name: label, exact: true }).click()
  await page.getByRole("option", { name: text, exact: true }).click()
  await page.locator("[data-slot=select-content]").waitFor({ state: "hidden" })
}
const holdSettings = async (demo) => {
  await demo.hover()
  await demo.locator("[data-slot=demo-controls]").waitFor()
}
const tests = {
  "bookmark-button": async (demo) => {
    const mark = demo.getByRole("button", { name: "북마크" })
    await mark.press("Space")
    await demo.getByRole("button", { name: "북마크", pressed: false }).waitFor()
    await mark.press("Enter")
    await demo.getByRole("button", { name: "북마크", pressed: true }).waitFor()
  },
  "copy-button": async (demo) => {
    await demo
      .getByRole("textbox", { name: "복사할 문구" })
      .fill("이 문구를 복사해요")
    await demo.getByText("이 문구를 복사해요", { exact: true }).waitFor()
    await demo.getByRole("button", { name: "샘플 문구 복사" }).click()
    await expectToast(demo, "문구를 복사했어요.", "복사했어요")
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      "이 문구를 복사해요"
    )
  },
  "progress-ring": async (demo) => {
    const slider = demo.getByRole("slider", { name: "진행률 조절" })
    await slider.press("ArrowRight")
    assert.equal(
      await demo.getByRole("progressbar").getAttribute("aria-valuenow"),
      "73"
    )
  },
  "icon-swap": async (demo) => {
    await demo.getByRole("button", { name: /해 아이콘/ }).click()
    await demo.getByRole("button", { name: /달 아이콘/ }).waitFor()
  },
  "dot-grid-spotlight": async (demo) => {
    const field = demo.getByRole("button", { name: /점 위에서/ })
    const canvas = field.locator("canvas")
    await canvas.waitFor()
    const before = await canvas.evaluate((el) => el.toDataURL())
    await field.press("Space")
    await page.waitForFunction(
      ({ before }) =>
        document
          .querySelector('[data-demo="dot-grid-spotlight"] canvas')
          ?.toDataURL() !== before,
      { before }
    )
    await choose(demo, "점 간격", "18px")
    assert.match(
      await demo.getByRole("combobox", { name: "점 간격" }).innerText(),
      /18px/
    )
  },
  "number-roll": async (demo) => {
    await choose(demo, "변경 단위", "10")
    await demo.getByRole("button", { name: "숫자 늘리기" }).press("Enter")
    assert.match(await demo.locator("[aria-live=polite]").innerText(), /1,309/)
  },
  "thinking-indicator": async (demo) => {
    await demo
      .getByRole("textbox", { name: "안내 문구" })
      .fill("작업을 준비해요")
    await demo
      .getByRole("status")
      .getByText("작업을 준비해요", { exact: true })
      .first()
      .waitFor()
    await choose(demo, "속도", "1.5배")
    assert.match(
      await demo.getByRole("combobox", { name: "속도" }).innerText(),
      /1.5배/
    )
  },
  "text-flip": async (demo) => {
    await demo
      .getByRole("textbox", { name: "문구 (쉼표로 구분)" })
      .fill("첫 장면,다음 장면")
    await demo.getByText("첫 장면", { exact: true }).waitFor()
    const control = demo.locator("[data-slot=playback]")
    const before = await control.getAttribute("aria-label")
    await control.click()
    assert.notEqual(await control.getAttribute("aria-label"), before)
  },
  "middle-truncation": async (demo) => {
    const file = demo.locator("div[title]").first()
    const width = (await file.boundingBox()).width
    await choose(demo, "너비", "40%")
    assert.ok((await file.boundingBox()).width < width)
  },
  "chevrons-up-down-icon": async (demo) => {
    const icon = demo.getByRole("button", { name: "파일 정보" })
    await icon.press("Enter")
    assert.equal(await icon.getAttribute("aria-expanded"), "true")
    await page.getByRole("dialog", { name: "파일 정보" }).waitFor()
    await icon.press("Enter")
    assert.equal(await icon.getAttribute("aria-expanded"), "false")
    await page
      .getByRole("dialog", { name: "파일 정보" })
      .waitFor({ state: "hidden" })
  },
  haptic: async (demo) => {
    await demo.getByRole("radio", { name: "두 번", exact: true }).click()
    const button = demo.getByRole("button", { name: "진동 체험하기" })
    const initialIcon = await button.locator("svg").getAttribute("class")
    await button.click()
    await demo
      .getByRole("status")
      .getByText("이 기기에서는 진동을 지원하지 않아요")
      .waitFor()
    assert.equal(await button.locator("svg").getAttribute("class"), initialIcon)
  },
  "github-contributions": async (demo) => {
    const squares = demo.locator("svg rect")
    await squares.first().waitFor()
    const previous = await squares.evaluateAll((nodes) =>
      nodes.map((node) => getComputedStyle(node).fill)
    )
    const winter = demo.getByRole("radio", { name: "겨울", exact: true })
    await winter.click()
    assert.ok(await winter.isChecked())
    // Compare the settled fill, not the first frame of the palette transition.
    await squares.evaluateAll(async (nodes) => {
      const transitions = nodes.flatMap((node) => node.getAnimations())
      await Promise.all(transitions.map((transition) => transition.finished))
    })
    assert.equal(
      await demo
        .locator('svg rect[data-level="3"]')
        .first()
        .evaluate((node) => getComputedStyle(node).fill),
      "rgb(48, 133, 219)"
    )
    assert.notDeepEqual(
      await squares.evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).fill)
      ),
      previous
    )
  },
}

try {
  await page.goto(base, { waitUntil: "domcontentloaded" })
  const requested = process.argv.slice(2)
  const failures = []
  const search = page.getByRole("searchbox", { name: "컴포넌트 검색" })
  for (const [slug, test] of Object.entries(tests)) {
    if (requested.length && !requested.includes(slug)) continue
    try {
      await page.locator('[data-gallery-ready="true"]').waitFor()
      await search.fill(slug)
      await page.waitForURL((url) => url.searchParams.get("q") === slug)
      const demo = page.locator('[data-demo="' + slug + '"]')
      await holdSettings(demo)
      await test(demo)
      const caption = demo.getByRole("link")
      const href = new URL(await caption.getAttribute("href"), base)
      assert.equal(href.pathname, "/components/" + slug)
      assert.equal(href.searchParams.get("q"), slug)
      await caption.click()
      await page.waitForURL(href.href, {
        waitUntil: "domcontentloaded",
        timeout: 25000,
      })
      await page.getByRole("heading", { level: 1 }).waitFor()
      await page.goBack({ waitUntil: "domcontentloaded" })
      console.log("PASS", slug, "interaction + detail")
    } catch (error) {
      failures.push(slug)
      console.error("FAIL", slug, error.message)
      await page.goto(base, { waitUntil: "domcontentloaded" })
    }
  }
  assert.deepEqual(failures, [])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
