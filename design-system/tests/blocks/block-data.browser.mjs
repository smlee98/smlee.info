import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://127.0.0.1:3176"
const output = ".omx/block-review"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})

async function within(page, surface) {
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1
    )
  )
  assert.ok(
    await surface.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)
  )
}

await mkdir(output, { recursive: true })
try {
  for (const [width, colorScheme] of [
    [1440, "light"],
    [768, "light"],
    [320, "dark"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme,
      hasTouch: width === 320,
      isMobile: width === 320,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    })
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))

    await page.goto(site + "/components/blocks?component=block-analytics")
    const analytics = page.getByRole("region", {
      name: "활동 분석",
      exact: true,
    })
    await analytics.waitFor()
    await analytics.getByRole("button", { name: "방문 8,133" }).waitFor()
    const visits = analytics.getByRole("group", {
      name: "방문 추이",
      exact: true,
    })
    await visits.press("ArrowRight")
    assert.match(
      await visits.getByRole("status").textContent(),
      /12\.17.*714명/
    )
    await visits.press("Escape")
    await analytics.getByRole("combobox", { name: "분석 기간" }).click()
    await page.getByRole("option", { name: "최근 28일", exact: true }).click()
    await analytics.getByRole("button", { name: "방문 26,410" }).waitFor()
    const signups = analytics.getByRole("button", { name: "가입 1,158" })
    await signups.press("Space")
    assert.equal(await signups.getAttribute("aria-pressed"), "true")
    await analytics
      .getByRole("group", { name: "가입 추이", exact: true })
      .waitFor()
    await analytics
      .locator("dd")
      .filter({ hasText: /^344명$/ })
      .waitFor()
    await within(page, analytics)
    await analytics.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
    await page.waitForFunction(
      () =>
        !document
          .querySelector('[data-slot="number-value"]')
          ?.getAnimations({ subtree: true })
          .some((animation) => animation.playState === "running")
    )
    await analytics.screenshot({
      path: output + "/analytics-" + width + ".png",
    })

    await page.goto(site + "/components/blocks?component=block-members")
    const members = page.getByRole("region", { name: "팀 멤버", exact: true })
    await members.waitFor()
    const search = members.getByRole("searchbox", { name: "멤버 검색" })
    const table = members.getByRole("table", { name: "워크스페이스 멤버" })
    assert.equal(await table.getByRole("row").count(), 5)
    await within(page, members)
    await members.screenshot({ path: output + "/members-" + width + ".png" })

    await search.fill("찾을 수 없는 멤버")
    await members.getByText("조건에 맞는 멤버가 없어요").waitFor()
    await members
      .getByRole("button", { name: "검색 조건 초기화" })
      .press("Space")
    assert.equal(await search.inputValue(), "")
    await members.getByRole("combobox", { name: "역할 필터" }).click()
    await page.getByRole("option", { name: "편집자", exact: true }).click()
    await page
      .locator('[data-slot="select-content"]')
      .waitFor({ state: "detached" })
    assert.equal(await table.getByRole("row").count(), 3)
    await members.getByRole("combobox", { name: "박유진 역할" }).click()
    await page.getByRole("option", { name: "뷰어", exact: true }).click()
    await page
      .locator('[data-slot="select-content"]')
      .waitFor({ state: "detached" })
    assert.equal(await table.getByRole("row").count(), 2)
    await search.and(page.locator(":focus")).waitFor()
    await members.getByRole("button", { name: "되돌리기" }).press("Space")
    assert.equal(await table.getByRole("row").count(), 3)

    await members
      .getByRole("checkbox", { name: "검색 결과의 모든 멤버 선택" })
      .press("Space")
    await members.getByText("2명 선택", { exact: true }).waitFor()
    const remove = members.getByRole("button", {
      name: "내보내기",
      exact: true,
    })
    await remove.press("Enter")
    const prompt = page.getByRole("alertdialog")
    await prompt.getByRole("button", { name: "취소" }).press("Space")
    await prompt.waitFor({ state: "detached" })
    assert.equal(
      await remove.evaluate((node) => node === document.activeElement),
      true
    )
    await remove.press("Enter")
    await prompt
      .getByRole("button", { name: "내보내기", exact: true })
      .press("Space")
    await expectToast(members, "2명을 내보냈어요.")
    await members.getByRole("button", { name: "되돌리기" }).press("Space")
    assert.equal(await table.getByRole("row").count(), 3)
    await within(page, members)
    assert.deepEqual(errors, [])
    console.log("PASS analytics and members", width, colorScheme)
    await page.close()
  }
} finally {
  await browser.close()
}
