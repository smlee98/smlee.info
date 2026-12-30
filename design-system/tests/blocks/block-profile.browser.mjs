import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const output = ".omx/block-profile"
const browser = await launchBrowser()
await mkdir(output, { recursive: true })

try {
  for (const [width, colorScheme] of [
    [1440, "light"],
    [320, "dark"],
  ]) {
    const page = await browser.newPage({
      colorScheme,
      viewport: { width, height: 900 },
      isMobile: width < 600,
      hasTouch: width < 600,
      reducedMotion: width < 600 ? "reduce" : "no-preference",
    })
    const errors = [],
      writes = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("request", (request) => {
      if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method()))
        writes.push(request.url())
    })
    page.setDefaultTimeout(16000)
    async function open(slug) {
      await page.goto(site + "/components/blocks/" + slug)
      const block = page.locator(
        '.showcase-detail [data-block-preview="' + slug + '"]'
      )
      await block.waitFor()
      return block
    }
    async function capture(block, key) {
      assert.ok(
        await block.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        key + " block overflow"
      )
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        ),
        key + " page overflow"
      )
      await block.screenshot({
        path: output + "/" + key + "-" + width + ".png",
      })
    }

    const profile = await open("edit-profile")
    const name = profile.getByRole("textbox", { name: "이름", exact: true })
    await name.fill("")
    await profile.getByRole("button", { name: "저장하기" }).click()
    await profile.getByRole("alert").waitFor()
    await name.and(page.locator(":focus")).waitFor()
    await name.fill("이봄")
    await profile.getByRole("button", { name: "취소", exact: true }).click()
    assert.equal(await name.inputValue(), "김서아")
    await name.fill("이봄")
    await profile
      .getByRole("textbox", { name: "한 줄 소개" })
      .fill("기록하면서 만들어요.")
    await profile.getByRole("button", { name: "저장하기" }).click()
    await expectToast(profile, "프로필을 저장했어요.")
    await profile.getByText("이봄", { exact: true }).first().waitFor()
    await capture(profile, "edit-profile")

    const photo = await open("profile-photo")
    const file = photo.locator('input[type="file"]')
    await file.setInputFiles({
      name: "invalid.png",
      mimeType: "image/png",
      buffer: Buffer.from("not a png"),
    })
    await photo.getByText("열 수 없는 이미지예요.").waitFor()
    const image = await page.evaluate(() => {
      const canvas = document.createElement("canvas")
      canvas.width = 120
      canvas.height = 100
      const ctx = canvas.getContext("2d")
      ctx.fillStyle = "#1260Cf"
      ctx.fillRect(0, 0, 120, 100)
      ctx.fillStyle = "#bde0ff"
      ctx.fillRect(40, 25, 40, 50)
      return canvas.toDataURL().split(",")[1]
    })
    await file.setInputFiles({
      name: "portrait.png",
      mimeType: "image/png",
      buffer: Buffer.from(image, "base64"),
    })
    const preview = photo.getByRole("img", { name: "프로필 사진 미리보기" })
    await preview.waitFor()
    const zoom = photo.getByRole("slider", { name: "사진 확대" })
    await zoom.press("ArrowRight")
    assert.equal(await zoom.getAttribute("aria-valuenow"), "105")
    await capture(photo, "profile-photo")
    await photo.getByRole("button", { name: "사진 적용하기" }).click()
    await expectToast(photo, "프로필 사진을 적용했어요.")
    assert.equal(
      await preview.evaluate((el) => el.style.transform),
      "scale(1.05)"
    )
    await photo.getByRole("button", { name: "사진 제거" }).click()
    await preview.waitFor({ state: "detached" })
    await expectToast(photo, "기본 프로필로 바꿨어요.")

    const publicProfile = await open("public-profile")
    for (const label of ["한 줄 소개", "활동 지역"])
      await publicProfile
        .getByRole("switch", { name: label, exact: true })
        .press("Space")
    await publicProfile.getByText("김서아", { exact: true }).waitFor()
    assert.equal(
      await publicProfile.getByText("서울", { exact: true }).count(),
      0
    )
    assert.equal(
      await publicProfile
        .getByText("Studio에서 팀의 작업을 정리하고 있어요.")
        .count(),
      0
    )
    const emailSwitch = publicProfile.getByRole("switch", {
      name: "이메일",
      exact: true,
    })
    await emailSwitch.click()
    await publicProfile.getByText("seoa@example.com", { exact: true }).waitFor()
    await capture(publicProfile, "public-profile")
    const privacy = publicProfile.getByRole("switch", { name: "비공개 프로필" })
    await privacy.click()
    assert.equal(await publicProfile.getByText("seoa@example.com").count(), 0)
    assert.equal(await publicProfile.getByText("김서아").count(), 0)
    await privacy.click()
    await publicProfile.getByText("seoa@example.com").waitFor()
    await emailSwitch.click()
    await publicProfile
      .getByText("seoa@example.com", { exact: true })
      .waitFor({ state: "detached" })

    const contacts = await open("contacts")
    const add = contacts.getByRole("button", { name: "이메일 추가" })
    await add.click()
    const address = contacts.getByRole("textbox", { name: "새 이메일" })
    await address.and(page.locator(":focus")).waitFor()
    await address.fill("seoa@example.com")
    await contacts.getByRole("button", { name: "인증하기" }).click()
    await contacts
      .getByRole("alert")
      .getByText("이미 등록된 이메일이에요.")
      .waitFor()
    const next = "new.profile@example.com"
    await address.fill(next)
    await contacts.getByRole("button", { name: "인증하기" }).click()
    const otp = contacts.getByRole("textbox", { name: "인증 코드" })
    await otp.and(page.locator(":focus")).waitFor()
    await otp.fill("000000")
    await contacts.getByRole("button", { name: "코드 확인" }).click()
    await contacts
      .getByRole("alert")
      .getByText("인증 코드가 일치하지 않아요.")
      .waitFor()
    assert.ok(
      await contacts
        .locator('[data-slot="input-otp-slot"]')
        .last()
        .evaluate(
          (el) =>
            el.getBoundingClientRect().right <=
            el.closest("form").getBoundingClientRect().right - 10
        ),
      "code digits must fit the form's inner padding"
    )
    await capture(contacts, "contacts-code")
    await otp.fill("483291")
    await contacts.getByRole("button", { name: "코드 확인" }).click()
    await add.and(page.locator(":focus")).waitFor()
    await expectToast(contacts, "이메일을 추가했어요.")
    await contacts.getByRole("button", { name: next + " 관리" }).click()
    await page.getByRole("menuitem", { name: "기본 이메일로 지정" }).click()
    const newRow = contacts.getByRole("listitem").filter({ hasText: next })
    await newRow.getByText("기본", { exact: true }).waitFor()
    assert.equal(await newRow.getByRole("button").count(), 0)
    const old = "seoa@example.com"
    const manage = contacts.getByRole("button", {
      name: old + " 관리",
      exact: true,
    })
    await manage.click()
    await page.getByRole("menuitem", { name: "이메일 삭제" }).click()
    const confirm = page.getByRole("alertdialog")
    await confirm.getByRole("button", { name: "취소", exact: true }).click()
    await manage.and(page.locator(":focus")).waitFor()
    await manage.click()
    await page.getByRole("menuitem", { name: "이메일 삭제" }).click()
    await confirm.getByRole("button", { name: "삭제하기" }).click()
    await manage.waitFor({ state: "detached" })
    await add.and(page.locator(":focus")).waitFor()
    await capture(contacts, "contacts")
    assert.deepEqual(errors, [])
    assert.deepEqual(writes, [])
    console.log("PASS profile blocks", width, colorScheme)
    await page.close()
  }
} finally {
  await browser.close()
}
