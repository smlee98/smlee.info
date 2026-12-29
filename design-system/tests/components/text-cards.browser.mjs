import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const out = ".omx/scenario-registration/text-cards"
await fs.mkdir(out, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})

const buttons = {
  "text-typing": "타이핑 재생",
  "text-reveal": "문구 재생",
  "streaming-text": "응답 시작",
}
async function open(page, slug, reduced = false) {
  await page.goto(site + "/components?component=" + slug, {
    waitUntil: "domcontentloaded",
  })
  const demo = page.locator('[data-ui-demo="' + slug + '"][data-detail="true"]')
  await demo
    .locator("button")
    .filter({ hasText: buttons[slug] })
    .waitFor({ state: reduced ? "attached" : "visible" })
  return demo
}

try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 890 },
    reducedMotion: "no-preference",
  })
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  const typing = await open(page, "text-typing")
  const visual = typing.locator(
    '[data-slot="lab-typing"] > [aria-hidden="true"]'
  )
  assert.equal(await visual.textContent(), "저장했어요.")
  await typing.getByRole("button", { name: "타이핑 재생" }).press("Space")
  await page.waitForFunction(() =>
    /[ㄱ-ㅎ]/u.test(
      document.querySelector('[data-slot="lab-typing"] > [aria-hidden="true"]')
        .textContent
    )
  )
  assert.equal(
    await typing.locator('[data-slot="lab-typing"] .sr-only').textContent(),
    "저장했어요."
  )
  await page.waitForFunction(
    () =>
      document.querySelector('[data-slot="lab-typing"] > [aria-hidden="true"]')
        .textContent === "저장했어요."
  )
  await typing.getByRole("button", { name: "타이핑 다시 재생" }).click()
  await page.waitForFunction(
    () =>
      document.querySelector('[data-slot="lab-typing"] > [aria-hidden="true"]')
        .textContent !== "저장했어요."
  )

  await typing.getByRole("combobox", { name: "문구" }).click()
  await page.getByRole("option", { name: "두 줄 안내" }).click()
  await typing
    .getByRole("button", { name: "타이핑 재생", exact: true })
    .waitFor()
  assert.equal(await visual.textContent(), "준비됐어요.\n이어서 시작해요.")

  const reveal = await open(page, "text-reveal")
  assert.equal(await reveal.locator('[data-slot="lab-line-reveal"]').count(), 0)
  await reveal.getByRole("button", { name: "문구 재생" }).click()
  const lines = reveal.locator('[data-slot="lab-reveal-line"]')
  assert.equal(await lines.count(), 2)
  assert.equal(
    await lines.nth(1).evaluate((n) => n.style.animationDelay),
    "150ms"
  )
  await reveal.getByRole("combobox").click()
  await page.getByRole("option", { name: /글자|character/ }).click()
  await reveal.getByRole("button", { name: "문구 재생" }).click()
  const glyphs = reveal.locator('[data-slot="lab-glyph"]')
  assert.ok((await glyphs.count()) > 10)
  assert.equal(
    await glyphs.nth(1).evaluate((n) => n.style.animationDelay),
    "40ms"
  )

  const stream = await open(page, "streaming-text")
  const visibleStream = stream.locator(
    '[data-slot="lab-streaming-text"] > [aria-hidden="true"]'
  )
  assert.equal(await visibleStream.count(), 0)
  const network = []
  page.on("request", (req) => {
    if (
      ["fetch", "xhr"].includes(req.resourceType()) &&
      !req.url().includes("/_next/")
    )
      network.push(req.url())
  })
  await stream.getByRole("button", { name: "응답 시작" }).click()
  await visibleStream.waitFor()
  await stream.getByRole("button", { name: "응답 중지" }).click()
  const paused = await visibleStream.textContent()
  assert.ok(paused.length > 0)
  assert.ok(
    paused.length <
      "이번 주에 작업 7건을 마쳤어요. 남은 작업 2건은 다음 주에 이어서 해요."
        .length
  )
  await page.waitForTimeout(420)
  assert.equal(await visibleStream.textContent(), paused)
  assert.equal(
    await stream
      .getByRole("status", { name: "", exact: true })
      .filter({ hasText: "중지됨" })
      .count(),
    1
  )
  await stream.getByRole("button", { name: "다시 응답" }).click()
  await stream.getByText("완료", { exact: true }).waitFor()
  assert.equal(
    await visibleStream.textContent(),
    "이번 주에 작업 7건을 마쳤어요. 남은 작업 2건은 다음 주에 이어서 해요."
  )
  await stream.screenshot({ path: out + "/streaming-desktop.png" })
  await stream.getByRole("button", { name: "초기화", exact: true }).click()
  assert.equal(await visibleStream.count(), 0)
  assert.equal(
    await stream
      .getByRole("button", { name: "응답 시작" })
      .evaluate((button) => button === document.activeElement),
    true
  )
  await page.getByRole("switch", { name: "동작 줄이기" }).check()
  await stream.getByRole("button", { name: "응답 시작" }).click()
  assert.equal(await stream.getByText("완료", { exact: true }).count(), 1)
  assert.deepEqual(network, [])
  assert.deepEqual(errors, [])

  const mobile = await browser.newPage({
    viewport: { width: 320, height: 820 },
    reducedMotion: "reduce",
    colorScheme: "dark",
    hasTouch: true,
  })
  await mobile.addInitScript(() => (localStorage.theme = "dark"))
  for (const slug of Object.keys(buttons)) {
    const demo = await open(mobile, slug, true)
    const trigger = demo.getByRole("button", {
      name: buttons[slug],
      exact: true,
    })
    if (slug === "streaming-text") await trigger.tap()
    else assert.equal(await trigger.isVisible(), false)
    if (slug === "text-typing") {
      assert.equal(
        await demo
          .locator('[data-slot="lab-typing"] > [aria-hidden="true"]')
          .textContent(),
        "저장했어요."
      )
    }
    if (slug === "text-reveal") {
      assert.match(await demo.innerText(), /작은 변화가/)
      assert.equal(
        await demo.evaluate(
          (el) =>
            el
              .getAnimations({ subtree: true })
              .filter((a) => a.animationName?.includes("lab-reveal")).length
        ),
        0
      )
    }
    if (slug === "streaming-text") {
      assert.equal(await demo.getByText("완료", { exact: true }).count(), 1)
      assert.match(
        await demo
          .locator('[data-slot="lab-streaming-text"] > [aria-hidden="true"]')
          .textContent(),
        /이어서 해요\.$/
      )
    }
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    )
    await demo.screenshot({ path: out + "/" + slug + "-mobile.png" })
  }
  console.log(
    "PASS Hangul composition/replay, line/character timing, append/cancel/reset without requests, reduced motion and 320px"
  )
} finally {
  await browser.close()
}
