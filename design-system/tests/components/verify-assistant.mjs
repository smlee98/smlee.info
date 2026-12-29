import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const require = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)
const { chromium } = require("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.BROWSER_EXECUTABLE ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const base = process.env.DESIGN_SYSTEM_URL || "http://127.0.0.1:3174"
try {
  for (const mode of ["light", "dark"]) {
    const errors = []
    const page = await browser.newPage({
      viewport: { width: mode === "light" ? 1280 : 390, height: 900 },
      colorScheme: mode,
      permissions: ["clipboard-write", "clipboard-read"],
    })
    page.setDefaultTimeout(10000)
    page.on("pageerror", (e) => errors.push(e.message))
    await page.addInitScript((theme) => {
      localStorage.setItem("theme", theme)
      window.testMicAccess = 0
      if (navigator.mediaDevices) {
        navigator.mediaDevices.getUserMedia = () => {
          window.testMicAccess++
          throw new Error("Scenario must not request microphone access")
        }
      }
    }, mode)
    assert.equal(
      (
        await page.goto(base + "/components?component=scenario-assistant")
      ).status(),
      200
    )
    const demo = page.locator("[data-ui-demo=scenario-assistant]")
    const app = demo.getByRole("region", { name: "로컬 AI 대화" })
    const button = (name) => app.getByRole("button", { name, exact: true })
    const prompt = app.getByRole("textbox", { name: "무엇이든 물어보세요" })
    await app.waitFor()
    await button("회의 결과를 세 단계로 정리해 줘").click()
    assert.match(await prompt.inputValue(), /세 단계/)
    await button("녹음 시작").click()
    await button("녹음 완료").click()
    await page.waitForFunction(() =>
      document
        .querySelector("[data-ui-demo=scenario-assistant] textarea")
        ?.value.includes("회의의 핵심")
    )
    await demo.locator("input[type=file]").setInputFiles({
      name: "요약.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("local ignored"),
    })
    await app.getByText("요약.txt", { exact: true }).waitFor()
    await prompt.dispatchEvent("compositionstart")
    await prompt.press("Enter")
    assert.equal(await button("응답 중지").count(), 0)
    await prompt.dispatchEvent("compositionend")
    await prompt.press("Enter")
    await button("응답 중지").press("Enter")
    await app
      .getByRole("status")
      .filter({ hasText: "응답을 중지했어요." })
      .waitFor()
    assert.equal(await app.getByRole("radio").count(), 0)
    await button("다시 시도").click()
    await app.getByRole("heading", { name: "회의에서 정한 세 가지" }).waitFor()
    await app
      .getByRole("status")
      .filter({ hasText: "응답을 마쳤어요." })
      .waitFor()
    assert.equal(
      await app.getByRole("article", { name: "나", exact: true }).count(),
      1
    )
    await button("응답 복사").click()
    await button("응답 복사").locator(".lucide-check").waitFor()
    await expectToast(app, "응답을 복사했어요.", "복사했어요.")
    assert.match(
      await page.evaluate(() => navigator.clipboard.readText()),
      /주문서에 최근 배송지/
    )
    await button("도움이 됨").click()
    assert.equal(await button("도움이 됨").getAttribute("aria-pressed"), "true")
    await button("다시 생성").click()
    await button("응답 중지").waitFor()
    await button("계속").waitFor()
    assert.equal(
      await button("도움이 됨").getAttribute("aria-pressed"),
      "false"
    )
    assert.equal(
      await app.getByRole("article", { name: "나", exact: true }).count(),
      1
    )
    await app.getByRole("radio", { name: "첫 문장만 남기기" }).check()
    await button("계속").click()
    const saved = app
      .getByRole("status")
      .filter({ hasText: "이 대화에 남긴 초안" })
    await saved.getByRole("button").click()
    await saved.getByText(/주문서에 최근 배송지/).waitFor()
    assert.doesNotMatch(await saved.innerText(), /디자인팀/)
    assert.equal(await app.getByRole("radio").count(), 0)
    assert.equal(await page.evaluate(() => window.testMicAccess), 0)
    assert.ok(await demo.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    assert.equal(
      await page
        .locator("html")
        .evaluate((el) => el.classList.contains("dark")),
      mode === "dark"
    )
    assert.deepEqual(errors, [])
    await fs.mkdir(".omx/hero/intelligence-local", { recursive: true })
    await demo.screenshot({
      path: ".omx/hero/intelligence-local/scenario-" + mode + ".jpg",
    })
    await page.close()
    console.log("로컬 AI 작업 시나리오", mode, "통과")
  }
} finally {
  await browser.close()
}
