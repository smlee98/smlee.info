import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const root = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const output = process.env.BLOCK_CAPTURE_DIR
if (output) await mkdir(output, { recursive: true })
const browser = await launchBrowser()

try {
  for (const width of [1440, 320]) {
    const mobile = width === 320
    const page = await browser.newPage({
      viewport: { width, height: 920 },
      colorScheme: mobile ? "dark" : "light",
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: mobile ? "reduce" : "no-preference",
    })
    await page.addInitScript((mobile) => {
      localStorage.theme = mobile ? "dark" : "light"
    }, mobile)
    const errors = [],
      writes = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("request", (req) => {
      if (!["GET", "HEAD"].includes(req.method())) writes.push(req.url())
    })
    const activate = (locator) => (mobile ? locator.tap() : locator.click())
    const snap = async (locator, key) => {
      assert.ok(
        await locator.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)
      )
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        )
      )
      if (output)
        await locator.screenshot({
          path: output + "/" + key + "-" + width + ".png",
        })
    }
    const open = async (slug) => {
      const response = await page.goto(root + "/components/blocks/" + slug)
      assert.equal(response.status(), 200)
      const block = page.locator('[data-block-preview="' + slug + '"]')
      await block.waitFor()
      await snap(block, slug)
      return block
    }
    const button = (block, name) =>
      block.getByRole("button", { name, exact: true })
    const focused = async (locator) =>
      locator.and(page.locator(":focus")).waitFor()
    const signup = await open("sign-up")
    const email = signup.getByLabel("이메일", { exact: true })
    await activate(button(signup, "가입하기"))
    const name = signup.getByLabel("이름", { exact: true })
    await focused(name)
    await name.fill("김서아")
    await activate(signup.getByText("이용약관 읽기"))
    await signup.getByText("계정 보호").waitFor()
    await activate(signup.getByText("이용약관 읽기"))
    assert.equal(await name.inputValue(), "김서아")
    await activate(button(signup, "가입하기"))
    await focused(email)
    await email.fill("studio@example.com")
    await signup.getByLabel("비밀번호", { exact: true }).fill("example-pass")
    await activate(button(signup, "비밀번호 보기"))
    assert.equal(
      await signup.getByLabel("비밀번호", { exact: true }).getAttribute("type"),
      "text"
    )
    await activate(button(signup, "가입하기"))
    const terms = signup.getByRole("checkbox", { name: /이용약관/ })
    await focused(terms)
    await signup.getByText("가입하려면 이용약관에 동의해 주세요.").waitFor()
    await activate(terms)
    await activate(button(signup, "가입하기"))
    await focused(signup.getByRole("heading", { name: "가입을 마쳤어요" }))
    await signup
      .getByText("예제 정보만 확인했어요. 실제 계정은 만들지 않았어요.", {
        exact: true,
      })
      .waitFor()
    assert.equal(await signup.getByRole("status").count(), 0)
    assert.equal(await email.count(), 0)
    await activate(button(signup, "다시 입력하기"))
    await focused(name)
    assert.equal(await email.inputValue(), "")

    await page.clock.install()
    const otp = await open("verify-code")
    const code = otp.getByLabel("6자리 인증 코드")
    await code.fill("123456")
    await activate(button(otp, "코드 확인하기"))
    await otp
      .getByText("코드를 확인하지 못했어요. 다시 입력해 주세요.")
      .waitFor()
    await code.evaluate((element) => {
      const clipboardData = new DataTransfer()
      clipboardData.setData("text", "128-406")
      element.dispatchEvent(
        new ClipboardEvent("paste", {
          clipboardData,
          bubbles: true,
          cancelable: true,
        })
      )
    })
    await code.and(page.locator('[value="128406"]')).waitFor()
    await snap(otp, "verify-code-entered")
    await activate(button(otp, "코드 확인하기"))
    await focused(otp.getByRole("heading", { name: "코드를 확인했어요" }))
    await activate(button(otp, "다시 확인하기"))
    await focused(code)
    await page.clock.fastForward(181000)
    await otp.getByText("코드가 만료됐어요.").waitFor()
    assert.ok(await code.isDisabled())
    await activate(button(otp, "코드 다시 받기"))
    await expectToast(otp, "예제 코드를 다시 준비했어요.")
    await focused(code)

    const reset = await open("reset-password")
    await reset.getByLabel("이메일", { exact: true }).fill("member@example.com")
    await activate(button(reset, "재설정 요청하기"))
    await focused(
      reset.getByRole("heading", { name: "이메일을 확인해 주세요" })
    )
    await activate(button(reset, "예제에서 설정하기"))
    const first = reset.getByLabel("새 비밀번호", { exact: true })
    const second = reset.getByLabel("새 비밀번호 확인")
    await first.fill("example-pass")
    const strength = reset.getByRole("meter", { name: "비밀번호 강도 예시" })
    const before = await strength.evaluate((n) => n.value)
    await second.fill("wrong-pass")
    await activate(button(reset, "비밀번호 바꾸기"))
    await focused(second)
    await reset.getByText("두 비밀번호가 일치하지 않아요.").waitFor()
    await second.fill("example-pass")
    assert.equal(await strength.evaluate((n) => n.value), before)
    await snap(reset, "reset-password-match")
    await activate(button(reset, "비밀번호 바꾸기"))
    await focused(
      reset.getByRole("heading", { name: "비밀번호 설정을 마쳤어요" })
    )

    assert.equal(await reset.getByRole("status").count(), 0)
    assert.equal(await second.count(), 0)
    await activate(button(reset, "처음부터 다시 해보기"))
    await focused(
      reset.getByRole("heading", { name: "비밀번호가 기억나지 않나요?" })
    )

    const reauth = await open("reauth")
    const draft = reauth.getByLabel("작업 메모")
    await draft.fill("저장하지 않은 초안")
    await draft.evaluate((el) => el.setSelectionRange(1, 4))
    await activate(button(reauth, "본인 확인하기"))
    const dialog = page.getByRole("dialog", { name: "본인 확인" })
    const password = dialog.getByLabel("비밀번호", { exact: true })
    await focused(password)
    await snap(dialog, "reauth-dialog")
    await activate(button(dialog, "확인하고 돌아가기"))
    await dialog.getByText("비밀번호를 입력해 주세요.").waitFor()
    await activate(button(dialog, "취소"))
    await focused(draft)
    assert.equal(await draft.inputValue(), "저장하지 않은 초안")
    assert.deepEqual(
      await draft.evaluate((el) => [el.selectionStart, el.selectionEnd]),
      [1, 4]
    )
    await activate(button(reauth, "본인 확인하기"))
    await password.fill("example-pass")
    await activate(button(dialog, "확인하고 돌아가기"))
    await reauth.getByText("다시 이어서 작업해 보세요").waitFor()
    await focused(draft)
    await snap(reauth, "reauth-resumed")

    assert.deepEqual(writes, [])
    assert.deepEqual(errors, [])
    console.log(
      "PASS",
      width,
      mobile ? "dark touch" : "light desktop",
      "signup validation, code paste/expiry/resend, password mismatch, session recovery and isolation"
    )
    await page.close()
  }
} finally {
  await browser.close()
}
