import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const root = process.env.SITE_URL ?? "http://localhost:3000"
const output = ".omx/scenario-promotions/motion-cards"
await fs.mkdir(output, { recursive: true })
const cases = [
  [1440, "light", "no-preference"],
  [320, "dark", "no-preference"],
  [320, "dark", "reduce"],
]
try {
  for (const [width, colorScheme, reducedMotion] of cases) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme,
      reducedMotion,
      hasTouch: width === 320,
      isMobile: width === 320,
    })
    page.setDefaultTimeout(12000)
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    const mode = width + "-" + reducedMotion
    const test = async (slug, run) => {
      const res = await page.goto(root + "/components?component=" + slug, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      })
      assert.equal(res?.status(), 200)
      const stage = page.locator(
        '[data-ui-demo="' + slug + '"] .showcase-detail'
      )
      await stage.waitFor()
      await run(stage)
      await page.evaluate(() => document.fonts.ready)
      const sizes = await stage.evaluate((el) => ({
        page: document.documentElement.scrollWidth - innerWidth,
        stage: el.scrollWidth - el.clientWidth,
      }))
      assert.ok(
        sizes.page <= 1 && sizes.stage <= 1,
        slug + " " + JSON.stringify(sizes)
      )
      if (reducedMotion === "no-preference")
        await stage.screenshot({
          path: output + "/" + slug + "-" + width + ".png",
        })
      console.log(mode, slug)
    }
    await test("bottom-tab", async (stage) => {
      const nav = stage.getByRole("navigation", { name: "작업실 내비게이션" })
      const home = nav.getByRole("button", { name: "홈" })
      const saved = nav.getByRole("button", { name: "저장 목록" })
      await home.waitFor()
      assert.equal(await home.getAttribute("aria-current"), "page")
      if (width === 320) await saved.tap()
      else await saved.press("Enter")
      assert.equal(await saved.getAttribute("aria-current"), "page")
      assert.equal(await home.getAttribute("aria-current"), null)
      await page.waitForFunction(() => {
        const nav = document.querySelector('[data-slot="lab-bottom-tab"]')
        const selected = nav
          .querySelector("[aria-current=page]")
          .getBoundingClientRect()
        const indicator = nav
          .querySelector("[aria-hidden=true]")
          .getBoundingClientRect()
        const lens = nav.querySelector('[data-slot="lab-bottom-lens"]')
        return (
          Math.abs(
            selected.x + selected.width / 2 - indicator.x - indicator.width / 2
          ) <= 1 && Number(getComputedStyle(lens).opacity) < 0.05
        )
      })
      assert.equal(
        await stage.getByText("저장 목록", { exact: true }).first().innerText(),
        "저장 목록"
      )
    })
    await test("check-result", async (stage) => {
      const result = stage.getByRole("img", { name: "완료" })
      await result.waitFor()
      assert.equal(
        await result.evaluate(
          (el) => el.getAnimations({ subtree: true }).length
        ),
        0
      )
      const play = stage.getByRole("button", { name: "모션 재생" })
      if (reducedMotion === "reduce")
        assert.equal(await play.isVisible(), false)
      else {
        await play.click()
        await result.evaluate((el) => {
          if (
            !el
              .getAnimations({ subtree: true })
              .some((a) => a.animationName?.includes("lab-check"))
          )
            throw Error("No CheckResult movement on replay")
        })
        await page.waitForFunction(() =>
          [
            ...document
              .querySelector('[data-slot="lab-check-result"]')
              .getAnimations({ subtree: true }),
          ].every((a) => a.playState !== "running")
        )
        await play.click()
        assert.ok(
          await result.evaluate((el) =>
            el
              .getAnimations({ subtree: true })
              .some((a) => a.playState === "running")
          )
        )
        await page.waitForFunction(() =>
          [
            ...document
              .querySelector('[data-slot="lab-check-result"]')
              .getAnimations({ subtree: true }),
          ].every((a) => a.playState !== "running")
        )
      }
    })
    await test("flip-card", async (stage) => {
      const button = stage.getByRole("button", { name: "여행 카드 뒤집기" })
      const face = stage.locator('[data-slot="lab-flip-face"]')
      await button.waitFor()
      assert.equal(await button.getAttribute("aria-pressed"), "false")
      assert.equal(await face.last().getAttribute("aria-hidden"), "true")
      if (width === 320) await button.tap()
      else await button.press("Space")
      assert.equal(await button.getAttribute("aria-pressed"), "true")
      assert.equal(await face.first().getAttribute("inert"), "")
      await face
        .last()
        .and(stage.locator("[data-face=back]:not([inert])"))
        .waitFor()
      assert.equal(await face.last().getAttribute("aria-hidden"), null)
      const save = stage.getByRole("button", { name: "코스 저장" })
      if (width !== 320) {
        await button.press("Tab")
        assert.ok(await save.evaluate((el) => document.activeElement === el))
        await save.press("Space")
        assert.equal(await save.getAttribute("aria-pressed"), "true")
      }
      await page.waitForFunction(() =>
        [
          ...document
            .querySelector('[data-slot="lab-flip-card"]')
            .getAnimations({ subtree: true }),
        ].every((a) => a.playState !== "running")
      )
    })
    await test("scroll-header", async (stage) => {
      const scene = stage.getByRole("region", { name: "주말 산책 계획" })
      await scene.waitFor()
      await scene.press("End")
      await page.waitForFunction(() =>
        document
          .querySelector('[data-slot="lab-scroll-header"]')
          ?.hasAttribute("data-condensed")
      )
      await page.waitForFunction(
        () =>
          +(
            document
              .querySelector('[data-slot="lab-scroll-progress"]')
              ?.style.getPropertyValue("--lab-progress") ?? 0
          ) > 0.98
      )
    })
    await test("scroll-reveal", async (stage) => {
      const scene = stage.getByRole("region", { name: "작업 타임라인" })
      const rows = scene.locator('[data-slot="lab-scroll-reveal"]')
      await rows.first().waitFor()
      await rows.first().and(scene.locator("[data-revealed]")).waitFor()
      assert.equal(await rows.last().getAttribute("data-revealed"), null)
      await scene.press("End")
      await rows.last().and(scene.locator("[data-revealed]")).waitFor()
      await stage.getByRole("button", { name: "처음부터 보기" }).click()
      assert.equal(await scene.evaluate((el) => el.scrollTop), 0)
      assert.equal(await rows.last().getAttribute("data-revealed"), null)
    })
    await test("marquee", async (stage) => {
      const track = stage.locator('[data-slot="lab-marquee-track"]')
      const play = stage.getByRole("button", { name: "흐름 재생" })
      await track.waitFor()
      if (reducedMotion === "reduce") {
        assert.equal(await play.isVisible(), false)
        assert.equal(await track.evaluate((el) => el.getAnimations().length), 0)
        return
      }
      assert.equal(
        await track.evaluate((el) => getComputedStyle(el).animationPlayState),
        "paused"
      )
      await play.click()
      await page.waitForFunction(
        () =>
          getComputedStyle(
            document.querySelector('[data-slot="lab-marquee-track"]')
          ).animationPlayState === "running"
      )
      assert.ok(await track.locator("[inert][aria-hidden=true]").count())
      await stage.getByRole("button", { name: "일시 정지" }).click()
      await page.waitForFunction(
        () =>
          getComputedStyle(
            document.querySelector('[data-slot="lab-marquee-track"]')
          ).animationPlayState === "paused"
      )
    })
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
