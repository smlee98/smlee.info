import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"
import { homedir } from "node:os"
import { join } from "node:path"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const b = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const dir =
  join(process.env.SML_REVIEW_DIR ?? join(homedir(), ".sml-review"), "verify") +
  "/"
await fs.mkdir(dir, { recursive: true })
try {
  for (const reduced of [false, true]) {
    const p = await b.newPage({
      viewport: { width: reduced ? 360 : 1440, height: 900 },
      colorScheme: reduced ? "dark" : "light",
      reducedMotion: reduced ? "reduce" : "no-preference",
      hasTouch: reduced,
    })
    const errors = []
    p.on("pageerror", (e) => errors.push(e.message))
    p.setDefaultTimeout(8000)
    const open = async (slug) => {
      await p.goto(
        (process.env.SITE_URL ?? "http://127.0.0.1:3174") +
          "/components?component=" +
          slug,
        { waitUntil: "domcontentloaded", timeout: 45000 }
      )
      const demo = p.locator('[data-ui-demo="' + slug + '"]')
      await demo.locator("button").first().waitFor()
      await p.evaluate(() => document.fonts.ready)
      return demo
    }
    const pause = (ms) => p.waitForTimeout(reduced ? 45 : ms)
    const d = await open("scenario-save")
    const ind = d.locator("[data-slot=tabs-indicator]")
    const tab = d.getByRole("tab")
    await tab.first().click()
    await pause(85)
    await tab.nth(1).click()
    await pause(110)
    await tab.last().click()
    await pause(500)
    await d.evaluate((e) => {
      if (e.scrollWidth > e.clientWidth + 1) throw Error("demo overflow")
    })
    const diff = await d.evaluate((n) => {
      const a = n
        .querySelector('[aria-selected="true"]')
        .getBoundingClientRect()
      const i = n
        .querySelector("[data-slot=tabs-indicator]")
        .getBoundingClientRect()
      return Math.max(Math.abs(a.right - i.right), Math.abs(a.left - i.left))
    })
    assert.ok(diff < 0.15, "indicator difference " + diff)
    assert.equal(await ind.getAttribute("data-direction"), "forward")
    const save = d.locator('button[type="submit"]')
    const width = (await save.boundingBox()).width
    const mode = d.getByRole("combobox", { name: "예제 응답" })
    async function setMode(name) {
      await mode.click()
      await p.getByRole("option", { name, exact: true }).click()
    }
    await setMode("저장 실패")
    await save.press("Space")
    assert.equal(await save.isDisabled(), true)
    const dots = save.locator("[data-slot=lab-loading-dots] > span")
    await dots.first().waitFor()
    assert.equal(await dots.count(), 3)
    assert.equal((await save.boundingBox()).width, width)
    await save.screenshot({ path: dir + "loading-" + reduced + ".png" })
    await d.getByText(/저장하지 못했어요/).waitFor()
    await save.and(p.locator(":focus")).waitFor()
    assert.equal(await p.locator("[data-sonner-toast]").count(), 0)
    assert.equal(
      await p.evaluate(() =>
        sessionStorage.getItem("ui:example:notifications")
      ),
      null
    )
    const first = d.getByRole("switch", { name: "새 댓글" })
    await setMode("1초 대기")
    const previous = await first.getAttribute("aria-checked")
    await save.click()
    await first.press("Space")
    assert.notEqual(await first.getAttribute("aria-checked"), previous)
    await d.getByText(/저장 중에 바꾼 설정/).waitFor()
    await first.and(p.locator(":focus")).waitFor()
    assert.equal(await p.locator("[data-sonner-toast]").count(), 0)
    assert.equal(
      await p.evaluate(
        () =>
          JSON.parse(sessionStorage.getItem("ui:example:notifications")).sms[0]
      ),
      previous === "true"
    )
    await setMode("즉시 응답")
    await save.click()
    await expectToast(d, "알림 설정을 저장했어요.", "저장했어요")
    await save.and(p.locator(":focus")).waitFor()
    assert.equal(await save.innerText(), "저장하기")
    assert.equal((await save.boundingBox()).width, width)
    assert.equal(await dots.count(), 0)
    assert.equal(
      await p.evaluate(
        () =>
          JSON.parse(sessionStorage.getItem("ui:example:notifications")).sms[0]
      ),
      previous !== "true"
    )
    await d.screenshot({ path: dir + "save-" + reduced + ".png" })
    console.log(
      "tabs, immediate response, failure, retry, and edit during pending",
      reduced,
      diff
    )
    for (const [slug, button, name, enter, exit] of [
      ["alert-dialog", "초안 삭제", "alertdialog", 360, 220],
      ["sheet", "장소 둘러보기", "dialog", 500, 700],
    ]) {
      const demo = await open(slug)
      const trigger = demo.getByRole("button", { name: button })
      const panel = p.getByRole(name)
      await trigger.click()
      await panel.waitFor()
      const read = (el) => getComputedStyle(el).animationDuration
      assert.equal(
        await panel.evaluate(read),
        reduced ? "0s" : enter / 1000 + "s"
      )
      await pause(enter + 35)
      await p.keyboard.press("Escape")
      if (!reduced) {
        const leaving = p.locator(
          '[data-slot="' +
            (slug === "sheet" ? "sheet-content" : "dialog-content") +
            '"][data-state=closed]'
        )
        await leaving.waitFor()
        assert.equal(await leaving.evaluate(read), exit / 1000 + "s")
        await trigger.evaluate((el) => el.click())
        await p.locator("[role=" + name + "][data-state=open]").waitFor()
        await pause(enter + 35)
        await p.keyboard.press("Escape")
      }
      await panel.waitFor({ state: "detached" })
      await trigger.and(p.locator(":focus")).waitFor()
      await p.waitForFunction(
        () =>
          !document.body.hasAttribute("data-scroll-locked") &&
          getComputedStyle(document.body).pointerEvents !== "none"
      )
      console.log(slug, "restored", reduced)
    }
    const toast = await open("toast")
    for (const [label, side] of [
      ["하단", "bottom"],
      ["상단", "top"],
    ]) {
      await toast.getByRole("combobox", { name: "알림 위치" }).press("Enter")
      await p.getByRole("option", { name: label, exact: true }).click()
      await toast.getByRole("button", { name: "보관", exact: true }).click()
      const msg = p
        .locator("[data-sonner-toast][data-y-position=" + side + "]")
        .filter({ hasText: "보관했어요" })
      await msg.waitFor()
      await pause(280)
      if (!reduced)
        assert.equal(
          await msg.evaluate(
            (e) => getComputedStyle(e).transitionDuration.split(",")[0]
          ),
          "0.2s"
        )
      await msg.screenshot({ path: dir + side + "-" + reduced + ".png" })
      await msg.getByRole("button", { name: "되돌리기" }).click()
      await toast.getByText("여행 계획").waitFor()
    }
    assert.deepEqual(errors, [])
    console.log("snack positions", reduced)
    await p.close()
  }
} finally {
  await b.close()
}
