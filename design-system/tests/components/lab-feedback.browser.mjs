import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"
import { homedir } from "node:os"
import { join } from "node:path"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const out =
  join(
    process.env.SML_REVIEW_DIR ?? join(homedir(), ".sml-review"),
    "feedback"
  ) + "/"
await fs.mkdir(out, { recursive: true })
const b = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const url =
  (process.env.SITE_URL ?? "http://127.0.0.1:3174") +
  "/components?component=scenario-feedback"
const errors = []
try {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const page = await b.newPage({
      viewport: {
        width: reducedMotion === "reduce" ? 390 : 1440,
        height: 1080,
      },
      colorScheme: reducedMotion === "reduce" ? "dark" : "light",
      reducedMotion,
    })
    page.on("pageerror", (e) => errors.push(e.message))
    await page.addInitScript(
      (mode) => (localStorage.theme = mode),
      reducedMotion === "reduce" ? "dark" : "light"
    )
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 })
    const tiles = page.locator("[data-lab]")
    await tiles.first().waitFor()
    await page.waitForLoadState("networkidle")
    assert.equal(await tiles.count(), 18)
    const tile = (name) => page.locator('[data-lab="' + name + '"]')
    await tile("DotLoader").getByRole("button", { name: "중지" }).click()
    assert.equal(
      await tile("DotLoader").locator('[data-slot="lab-loading-dots"]').count(),
      0
    )
    await tile("DotLoader").getByRole("button", { name: "다시 시작" }).click()
    const dots = tile("DotLoader").locator(
      '[data-slot="lab-loading-dots"] > span'
    )
    assert.equal(await dots.count(), 3)
    assert.deepEqual(
      await dots.evaluateAll((nodes) =>
        nodes.map((n) => getComputedStyle(n).animationDelay)
      ),
      reducedMotion === "reduce" ? ["0s", "0s", "0s"] : ["0s", "0.15s", "0.3s"]
    )
    assert.equal(
      await dots.first().evaluate((n) => n.getAnimations().length),
      reducedMotion === "reduce" ? 0 : 1
    )
    if (reducedMotion === "no-preference") {
      for (const [name, phase] of [
        ["land", 0.9],
        ["squash", 0.99],
        ["peak", 0.46],
      ]) {
        const data = await dots.first().evaluate((n, phase) => {
          const a = n.getAnimations()[0]
          a.pause()
          a.currentTime = 804 * phase
          return {
            transform: getComputedStyle(n).transform,
            opacity: Number(getComputedStyle(n).opacity),
          }
        }, phase)
        assert.ok(
          name === "peak" ? data.opacity > 0.97 : data.opacity < 0.27,
          JSON.stringify(data)
        )
        await tile("DotLoader").screenshot({
          path: out + "/local-dot-" + name + ".png",
        })
      }
    }

    const button = tile("ButtonLoader").getByRole("button", {
      name: "변경 사항 저장",
    })
    const before = await button.boundingBox()
    await button.press("Space")
    assert.equal(await button.isDisabled(), true)
    assert.equal(await button.getAttribute("aria-busy"), "true")
    assert.equal((await button.boundingBox()).width, before.width)
    await tile("ButtonLoader")
      .getByRole("button", { name: "저장 끝내기" })
      .press("Space")
    assert.equal(await button.isEnabled(), true)

    for (const name of ["ProgressBar", "ProgressOval"]) {
      const t = tile(name)
      await t.getByRole("button", { name: "50% 진행" }).click()
      if (reducedMotion === "no-preference") {
        await page.waitForFunction((name) => {
          const el = document.querySelector(
            '[data-lab="' + name + '"] [role=progressbar]'
          )
          const v = Number(el?.getAttribute("aria-valuenow"))
          return v > 6 && v < 45
        }, name)
        await t.screenshot({ path: out + "/local-" + name + "-progress.png" })
      }
      await page.waitForFunction(
        (name) =>
          document
            .querySelector('[data-lab="' + name + '"] [role=progressbar]')
            ?.getAttribute("aria-valuenow") === "50",
        name
      )
      await t.getByText("50%", { exact: true }).waitFor()
    }

    for (const name of [
      "BookmarkClick",
      "LikeClick",
      "GoodClick",
      "ClickCountUp",
    ]) {
      const t = tile(name)
      const action = t.getByRole("button")
      await action.press("Space")
      assert.equal(await action.getAttribute("aria-pressed"), "true")
      if (reducedMotion === "no-preference") {
        const mark = t.locator('[data-slot="lab-reaction-mark"]')
        assert.equal(
          await mark.evaluate(
            (n) => n.getAnimations()[0]?.effect.getTiming().duration
          ),
          500
        )
      }
      await action.press("Space")
      assert.equal(await action.getAttribute("aria-pressed"), "false")
    }

    const roll = tile("NumberRoll")
    await roll.getByRole("button", { name: "수량 높이기" }).press("Space")
    assert.equal(
      await roll
        .locator('[data-slot="number-value"]')
        .getAttribute("data-direction"),
      "up"
    )
    assert.equal(await roll.locator(".sr-only").textContent(), "21")
    await roll.getByRole("button", { name: "수량 낮추기" }).press("Space")
    assert.equal(
      await roll
        .locator('[data-slot="number-value"]')
        .getAttribute("data-direction"),
      "down"
    )
    assert.equal(await roll.locator(".sr-only").textContent(), "20")
    await tile("CheckPop").getByRole("button", { name: "다시 보기" }).click()
    const outline = tile("CheckPop").locator('[data-slot="lab-check-line"]')
    if (reducedMotion === "no-preference") {
      assert.deepEqual(
        await outline.evaluate((n) =>
          n
            .getAnimations()
            .map((a) => [
              a.effect.getTiming().delay,
              a.effect.getTiming().duration,
            ])
        ),
        [[550, 350]]
      )
    } else {
      assert.equal(await outline.evaluate((n) => n.getAnimations().length), 0)
    }
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth
      ),
      0
    )
    await page.evaluate(() => scrollTo(0, 0))
    await page.screenshot({ path: out + "/local-" + reducedMotion + ".png" })
    console.log(
      reducedMotion + ": 18 demos, keyboard, timing and overflow passed"
    )
    // Standalone showcase cards start quietly. Replay only after an explicit action.
    for (const [slug, trigger, slot, count, ready] of [
      ["spinner", "새로고침", "spinner", 1, "받은 편지함을 업데이트했어요."],
      ["skeleton", "다시 불러오기", "skeleton", 3, "프론트엔드 개발자"],
    ]) {
      await page.goto(url.replace("scenario-feedback", slug), {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      })
      const demo = page.locator('[data-ui-demo="' + slug + '"]')
      const button = demo.getByRole("button", { name: trigger, exact: true })
      const indicators = demo.locator('[data-slot="' + slot + '"]')
      await button.waitFor()
      await page.waitForLoadState("networkidle")
      assert.equal(await indicators.count(), 0)
      if (slug === "skeleton")
        await demo.getByText(ready, { exact: true }).waitFor()
      await button.press("Enter")
      await indicators.first().waitFor({ state: "attached" })
      assert.equal(await indicators.count(), count)
      // The busy label may change while the same control stays disabled.
      assert.equal(await demo.getByRole("button").isDisabled(), true)
      assert.equal(
        await indicators
          .first()
          .evaluate((node) => node.getAnimations({ subtree: true }).length > 0),
        reducedMotion === "no-preference"
      )
      await indicators.first().waitFor({ state: "detached" })
      if (slug === "spinner") await expectToast(demo, ready, "최신 상태예요.")
      else await demo.getByText(ready, { exact: true }).waitFor()
      assert.equal(await button.isEnabled(), true)
    }
    console.log(reducedMotion + ": on-demand Spinner and Skeleton passed")
    await page.close()
  }
} finally {
  await b.close()
}
assert.deepEqual(errors, [])
