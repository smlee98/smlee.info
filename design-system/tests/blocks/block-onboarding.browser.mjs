import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const url =
  (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components/blocks"
const out = process.env.SCREENSHOT_DIR ?? ".omx/block-onboarding"
await mkdir(out, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const button = (view, name) => view.getByRole("button", { name, exact: true })
const focused = (page, locator) => locator.and(page.locator(":focus")).waitFor()

async function workspace(page, view, press) {
  const name = view.getByLabel("작업실 이름", { exact: true })
  await press(button(view, "다음"))
  await focused(page, name)
  await view
    .getByRole("alert")
    .getByText("작업실 이름을 입력해 주세요.")
    .waitFor()
  await name.fill("디자인팀")
  await press(button(view, "다음"))
  await focused(
    page,
    view.getByRole("heading", { name: "작업실 주소를 정해요" })
  )
  const address = view.getByLabel("작업실 주소", { exact: true })
  await address.fill("studio")
  await press(button(view, "작업실 만들기"))
  await view
    .getByRole("alert")
    .getByText(/이미 쓰고 있는 주소/)
    .waitFor()
  await focused(page, address)
  await press(button(view, "이전"))
  assert.equal(await name.inputValue(), "디자인팀")
  await press(button(view, "다음"))
  await address.fill("design-studio")
  await press(button(view, "작업실 만들기"))
  await focused(
    page,
    view.getByRole("heading", { name: "작업실을 만들었어요" })
  )
  await view
    .getByText("studio.example/design-studio", { exact: true })
    .waitFor()
  await press(button(view, "다시 시작"))
  assert.equal(await name.inputValue(), "")
}

async function invitations(page, view, press) {
  const email = view.getByLabel("이메일", { exact: true })
  await email.fill("YUjin@example.com, seoa@example.com")
  await email.press("Enter")
  const queue = view.getByRole("list", { name: "초대할 이메일", exact: true })
  assert.equal(await queue.getByRole("listitem").count(), 3)
  await press(view.getByRole("combobox", { name: "역할", exact: true }))
  await press(page.getByRole("option", { name: "뷰어", exact: true }))
  await view.getByText(/문서를 볼 수 있지만/).waitFor()
  await press(button(view, "초대 보내기"))
  await view
    .getByRole("status")
    .getByText(/1명에게는 보내지 못했어요/)
    .waitFor()
  assert.equal(await queue.getByRole("listitem").count(), 1)
  await press(button(view, "남은 초대 다시 보내기"))
  await view
    .getByRole("status")
    .getByText(/3명에게 초대를 보냈어요/)
    .waitFor()
  assert.equal(await queue.count(), 0)
}

async function interests(page, view, press) {
  const design = view.getByRole("checkbox", { name: "디자인", exact: true })
  await design.press("Space")
  assert.equal(await design.getAttribute("aria-checked"), "true")
  await press(view.getByRole("checkbox", { name: "개발", exact: true }))
  await view.getByRole("status").getByText("2개 선택").waitFor()
  await press(button(view, "선택 완료"))
  await focused(page, view.getByRole("heading", { name: "선택을 마쳤어요" }))
  assert.equal(
    await view
      .getByRole("list", { name: "선택한 주제" })
      .getByRole("listitem")
      .count(),
    2
  )
  await press(button(view, "다시 선택"))
  assert.equal(await design.getAttribute("aria-checked"), "true")
  await press(button(view, "건너뛰기"))
  await view.getByText(/지금 고른 주제는 없어요/).waitFor()
}

async function checklist(page, view, press) {
  const progress = view.getByRole("progressbar")
  assert.equal(await progress.getAttribute("aria-valuenow"), "1")
  for (const box of await view.getByRole("checkbox").all()) {
    if ((await box.getAttribute("aria-checked")) === "false") await press(box)
  }
  assert.equal(await progress.getAttribute("aria-valuenow"), "4")
  await view
    .getByRole("status")
    .getByText(/모든 항목을 완료/)
    .waitFor({ state: "attached" })
  const collapse = view.getByRole("button", { name: /접기/ })
  await press(collapse)
  assert.equal(await view.getByRole("checkbox").count(), 0)
  await press(view.getByRole("button", { name: /펼치기/ }))
  assert.equal(await progress.getAttribute("aria-valuenow"), "4")
  await press(button(view, "되돌리기"))
  assert.equal(await progress.getAttribute("aria-valuenow"), "3")
}

try {
  for (const [width, colorScheme] of [
    [1440, "light"],
    [320, "dark"],
  ]) {
    const mobile = width < 600
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme,
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: mobile ? "reduce" : "no-preference",
    })
    page.setDefaultTimeout(15000)
    const errors = [],
      writes = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("request", (request) => {
      if (!["GET", "HEAD"].includes(request.method()))
        writes.push(request.method() + " " + request.url())
    })
    try {
      for (const [slug, run] of [
        ["create-workspace", workspace],
        ["invite-team", invitations],
        ["interests", interests],
        ["checklist", checklist],
      ]) {
        const response = await page.goto(url + "?component=block-" + slug, {
          waitUntil: "domcontentloaded",
        })
        assert.equal(response.status(), 200)
        const view = page.locator('[data-block-preview="' + slug + '"]')
        await view.waitFor()
        await view.screenshot({ path: out + "/" + slug + "-" + width + ".png" })
        assert.ok(
          await view.evaluate(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 &&
              document.documentElement.scrollWidth <= innerWidth + 1
          ),
          slug + " overflow"
        )
        await run(page, view, (locator) =>
          mobile ? locator.tap() : locator.click()
        )
        await view.screenshot({
          path: out + "/" + slug + "-" + width + "-after.png",
        })
      }
      assert.deepEqual(errors, [])
      assert.deepEqual(writes, [])
      console.log(
        "PASS",
        width,
        colorScheme,
        "workspace, invite, interests and checklist"
      )
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
