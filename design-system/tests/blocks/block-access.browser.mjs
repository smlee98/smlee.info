import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const require = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)
const { chromium } = require("playwright-core")
const root = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const output = process.env.BLOCK_CAPTURE_DIR
if (output) await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})

try {
  for (const width of [1440, 320]) {
    const mobile = width === 320
    const page = await browser.newPage({
      viewport: { width, height: 920 },
      colorScheme: mobile ? "dark" : "light",
      reducedMotion: mobile ? "reduce" : "no-preference",
      isMobile: mobile,
      hasTouch: mobile,
    })
    await page.addInitScript((mobile) => {
      localStorage.theme = mobile ? "dark" : "light"
    }, mobile)
    const errors = []
    const writes = []
    const activate = (button) => (mobile ? button.tap() : button.click())
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("request", (request) => {
      if (!["GET", "HEAD"].includes(request.method()))
        writes.push(request.url())
    })
    const open = async (slug) => {
      const response = await page.goto(
        root + "/components/blocks?component=block-" + slug
      )
      assert.equal(response.status(), 200)
      const block = page.locator('[data-block-preview="' + slug + '"]')
      await block.waitFor()
      assert.ok(
        await block.evaluate(
          (element) => element.scrollWidth <= element.clientWidth + 1
        )
      )
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        )
      )
      return block
    }
    const signIn = await open("sign-in")
    const email = signIn.getByRole("textbox", { name: "이메일" })
    const password = signIn.getByLabel("비밀번호", { exact: true })
    const submit = signIn.getByRole("button", { name: "로그인하기" })
    await submit.press("Enter")
    await signIn
      .getByRole("alert")
      .getByText("이메일을 입력해 주세요.")
      .waitFor()
    await email.and(page.locator(":focus")).waitFor()
    await email.fill("studio@example.com")
    await email.press("Enter")
    await signIn
      .getByRole("alert")
      .getByText("비밀번호를 입력해 주세요.")
      .waitFor()
    await password.and(page.locator(":focus")).waitFor()
    await activate(signIn.getByRole("button", { name: "예제 정보 채우기" }))
    await signIn.getByRole("button", { name: "비밀번호 보기" }).press("Space")
    assert.equal(await password.getAttribute("type"), "text")
    await activate(signIn.getByRole("button", { name: "비밀번호 숨기기" }))
    assert.equal(await password.getAttribute("type"), "password")
    if (output)
      await signIn.screenshot({ path: output + "/sign-in-" + width + ".png" })
    await password.press("Enter")
    await signIn
      .getByText("실제 계정에 연결하지 않았어요.", { exact: true })
      .waitFor()
    assert.equal(
      await signIn.getByRole("status").count(),
      0,
      "The focused success heading announces the result only once"
    )
    assert.equal(await password.count(), 0)
    await signIn
      .getByRole("heading", { name: "예제 로그인을 마쳤어요" })
      .and(page.locator(":focus"))
      .waitFor()
    await activate(signIn.getByRole("button", { name: "다시 입력하기" }))
    await email.and(page.locator(":focus")).waitFor()
    assert.equal(await password.inputValue(), "")

    const notifications = await open("notifications")
    const toggle = notifications.getByRole("switch", { name: "댓글과 멘션" })
    const emailTab = notifications.getByRole("tab", { name: "이메일" })
    const push = notifications.getByRole("tab", { name: "앱 알림" })
    const save = notifications.getByRole("button", { name: "저장하기" })
    const cancel = notifications.getByRole("button", {
      name: "취소",
      exact: true,
    })
    const status = notifications.getByRole("status")
    assert.equal(await toggle.getAttribute("aria-checked"), "true")
    assert.ok(await save.isDisabled())
    await toggle.press("Space")
    assert.equal(await toggle.getAttribute("aria-checked"), "false")
    await status.getByText("저장하지 않은 변경사항이 있어요.").waitFor()
    await push.press("ArrowRight")
    await emailTab.and(page.locator('[aria-selected="true"]:focus')).waitFor()
    assert.equal(await toggle.getAttribute("aria-checked"), "false")
    await activate(toggle)
    await activate(cancel)
    await status.getByText("변경사항이 없어요.").waitFor()
    assert.equal(await page.locator("[data-sonner-toast]").count(), 0)
    assert.equal(await toggle.getAttribute("aria-checked"), "false")
    await activate(push)
    assert.equal(await toggle.getAttribute("aria-checked"), "true")
    await activate(toggle)
    if (output) {
      await notifications.evaluate((element) => {
        element.scrollIntoView({ block: "center", behavior: "instant" })
      })
      await notifications.screenshot({
        path: output + "/notifications-" + width + ".png",
        animations: "disabled",
      })
    }
    await activate(save)
    await expectToast(notifications, "변경사항을 저장했어요.")
    await status.getByText("변경사항이 없어요.").waitFor()
    assert.equal(await toggle.getAttribute("aria-checked"), "false")
    assert.ok(await save.isDisabled())
    assert.deepEqual(errors, [])
    assert.deepEqual(writes, [], "Demo blocks must not write to the network")
    await page.close()
    console.log(
      "PASS",
      width,
      mobile ? "dark" : "light",
      "validation, password reveal, notification drafts and save"
    )
  }
} finally {
  await browser.close()
}
