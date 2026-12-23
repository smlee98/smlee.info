// From the repository root, start yarn dev on :3174, then run
// node design-system/scenarios.browser.mjs [optional scenario slugs].
import assert from "node:assert/strict"
import { mkdirSync } from "node:fs"
import { createRequire } from "node:module"

const require = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
)
const { chromium } = require("playwright-core")
const url = process.env.COMPONENTS_URL || "http://127.0.0.1:3174/components"
const browser = await chromium.launch({
  executablePath:
    process.env.BROWSER_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const out = process.env.SCENARIO_CAPTURE_DIR
if (out) mkdirSync(out, { recursive: true })

const flows = [
  ["scenario-account", "로그인과 회원가입", account],
  ["form", "프로필 수정", profile],
  ["scenario-dashboard", "프로젝트 대시보드", dashboard],
  ["table", "기간별 작업 내역", table],
  ["kanban", "칸반 보드", kanban],
  ["scenario-assistant", "AI 어시스턴트", assistant],
  ["scenario-preferences", "모바일 알림 설정", preferences],
]
const selected = process.argv.slice(2)
assert.ok(
  selected.every((key) => flows.some(([slug]) => slug === key)),
  "Unknown flow slug"
)

async function account(page, demo) {
  const mail = demo.getByLabel("이메일", { exact: true })
  const pass = demo.getByLabel("비밀번호", { exact: true })
  await mail.fill("ui-test@example.com")
  await pass.fill("short")
  await demo.getByRole("button", { name: "로그인하기", exact: true }).click()
  const error = demo.getByRole("alert")
  assert.match(await error.textContent(), /8자 이상/)
  assert.equal(await pass.getAttribute("aria-invalid"), "true")
  assert.equal(
    await pass.evaluate((node) => node === document.activeElement),
    true
  )
  await pass.fill("example-123")
  await demo.getByRole("button", { name: "비밀번호 보기" }).click()
  assert.equal(await pass.getAttribute("type"), "text")
  await demo.getByRole("button", { name: "비밀번호 숨기기" }).click()
  assert.equal(await pass.getAttribute("type"), "password")
  const permitted = await pass.evaluate((node) =>
    node.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
        isComposing: true,
      })
    )
  )
  assert.equal(permitted, false, "IME Enter must not submit")
  await demo.getByRole("button", { name: "로그인하기" }).click()
  await demo.getByText("입력을 확인했어요", { exact: true }).waitFor()
  await demo.getByRole("button", { name: "다시 입력하기" }).click()
  assert.equal(await mail.inputValue(), "")
  assert.equal(await pass.inputValue(), "")
  await demo.getByRole("tab", { name: "회원가입" }).click()
  const name = demo.getByLabel("이름", { exact: true })
  await name.fill("테스트 사용자")
  await mail.fill("signup@example.com")
  await pass.fill("demo-password")
  const terms = demo.getByRole("checkbox", { name: "예제 이용약관에 동의해요" })
  const join = demo.getByRole("button", { name: "가입하기" })
  await join.click()
  assert.equal(await terms.getAttribute("aria-checked"), "false")
  assert.equal(
    await demo.locator("form").evaluate((form) => form.checkValidity()),
    false
  )
  assert.equal(
    await demo.getByText("입력을 확인했어요", { exact: true }).count(),
    0
  )
  await terms.press("Space")
  assert.equal(await terms.getAttribute("aria-checked"), "true")
  await join.click()
  await demo.getByText("입력을 확인했어요", { exact: true }).waitFor()
}
async function dashboard(page, demo) {
  const project = demo.getByRole("combobox", { name: "프로젝트" })
  const progress = demo.getByRole("progressbar", { name: "작업 완료율" })
  assert.equal(await progress.getAttribute("aria-valuenow"), "36")
  assert.equal(await progress.getAttribute("aria-valuemax"), "48")
  await project.click()
  await page.getByRole("option", { name: "팀 블로그", exact: true }).click()
  await page.getByRole("listbox").waitFor({ state: "hidden" })
  await demo.getByText("팀 블로그", { exact: true }).last().waitFor()
  assert.equal(await progress.getAttribute("aria-valuenow"), "17")
  assert.equal(await progress.getAttribute("aria-valuemax"), "32")
  const chart = demo.getByRole("group", { name: "요일별 누적 완료 건수" })
  await chart.press("End")
  assert.match(await chart.getByRole("status").textContent(), /일.*17건/)
  await chart.press("Escape")
  await chart.getByRole("status").waitFor({ state: "hidden" })
  const series = demo.getByRole("button", { name: "완료한 작업 표시" })
  await series.press("Space")
  assert.equal(await series.getAttribute("aria-pressed"), "false")
  await demo.getByText("표시할 데이터가 없어요.").waitFor()
  await series.press("Space")
  assert.equal(await series.getAttribute("aria-pressed"), "true")
  await project.click()
  await page.getByRole("option", { name: "디자인 시스템", exact: true }).click()
  await page.getByRole("listbox").waitFor({ state: "hidden" })
  assert.equal(await progress.getAttribute("aria-valuenow"), "36")
}
async function preferences(page, demo) {
  const open = demo.getByRole("button", { name: /알림 설정/ })
  assert.match(await open.textContent(), /하루에 한 번/)
  await open.tap()
  const drawer = page.getByRole("dialog", { name: "알림 설정" })
  const toggle = drawer.getByRole("switch", { name: "작업 알림" })
  const period = drawer.getByRole("button", { name: /알림 주기/ })
  await toggle.tap()
  assert.equal(await toggle.getAttribute("aria-checked"), "false")
  assert.equal(await period.isEnabled(), false)
  await toggle.tap()
  await period.tap()
  const nested = page.getByRole("dialog", { name: "알림 주기" })
  await nested.getByRole("radio", { name: "일주일에 한 번" }).tap()
  await nested.getByRole("button", { name: "적용" }).tap()
  await nested.waitFor({ state: "hidden" })
  assert.match(await period.textContent(), /일주일에 한 번/)
  await drawer.getByRole("button", { name: "저장", exact: true }).tap()
  await drawer.waitFor({ state: "hidden" })
  assert.match(await open.textContent(), /일주일에 한 번/)
  assert.equal(
    await open.evaluate((node) => node === document.activeElement),
    true
  )
  await open.tap()
  await toggle.tap()
  await page.keyboard.press("Escape")
  await drawer.waitFor({ state: "hidden" })
  assert.match(
    await open.textContent(),
    /일주일에 한 번/,
    "Escape must discard unsaved changes"
  )
  await open.tap()
  assert.equal(await toggle.getAttribute("aria-checked"), "true")
  await toggle.tap()
  await drawer.getByRole("button", { name: "저장", exact: true }).tap()
  await drawer.waitFor({ state: "hidden" })
  assert.match(await open.textContent(), /꺼짐/)
}
async function profile(page, demo) {
  const trigger = demo.getByRole("button", { name: "프로필 수정" })
  await trigger.click()
  const dialog = page.getByRole("dialog", { name: "프로필 수정" })
  await dialog.getByLabel("이름").fill("홍길동")
  await dialog.getByRole("checkbox", { name: "모두에게 공개" }).press("Space")
  await dialog.getByRole("button", { name: "저장" }).click()
  await dialog.waitFor({ state: "hidden" })
  assert.match(await demo.locator("output").textContent(), /홍길동 · 나만 보기/)
  assert.equal(
    await trigger.evaluate((node) => node === document.activeElement),
    true
  )
}
async function table(page, demo) {
  const body = demo.getByRole("table", { name: "변경 내역" }).locator("tbody")
  assert.match(await demo.locator("output").textContent(), /^6건 중/)
  assert.ok((await body.locator("tr").count()) >= 3)
  await demo.getByRole("button", { name: "기간 선택" }).click()
  const calendar = page.locator("[data-slot=calendar]")
  await calendar.waitFor()
  const today = calendar.locator('[aria-current="date"]')
  const ymd = await today.getAttribute("data-day")
  await today.click()
  await calendar.locator('[data-day="' + ymd + '"]').click()
  await calendar.waitFor({ state: "hidden" })
  assert.equal(await body.locator("tr").count(), 1)
  assert.match(await body.textContent(), /검색/)
  await demo.getByRole("button", { name: "초기화" }).click()
  assert.match(await demo.locator("output").textContent(), /^6건 중/)
  assert.ok((await body.locator("tr").count()) >= 3)
}
async function kanban(page, demo) {
  const move = demo.getByRole("button", { name: "피드백 정리 다음 열" })
  await move.press("Enter")
  await demo.getByRole("button", { name: "피드백 정리 이전 열" }).waitFor()
  assert.match(await demo.getByRole("status").textContent(), /진행 중/)
}
async function assistant(page, demo) {
  await demo
    .getByRole("button", { name: "회의 결과를 세 단계로 정리해 줘" })
    .click()
  await demo.getByRole("button", { name: "메시지 보내기" }).click()
  await demo.getByText("응답을 마쳤어요.", { exact: true }).waitFor()
  await demo
    .getByText("이 답변은 로컬 시연용이에요.", { exact: true })
    .waitFor()
  await demo.getByText("시연용 초안을 남길까요?", { exact: true }).waitFor()
}

let failed = 0
try {
  for (const [slug, title, run] of flows) {
    if (selected.length && !selected.includes(slug)) continue
    const mobile = slug === "scenario-preferences"
    const page = await browser.newPage(
      mobile
        ? {
            viewport: { width: 390, height: 844 },
            isMobile: true,
            hasTouch: true,
            colorScheme: "dark",
            reducedMotion: "reduce",
          }
        : { viewport: { width: 1280, height: 900 } }
    )
    page.setDefaultTimeout(10000)
    page.setDefaultNavigationTimeout(30000)
    const pageErrors = [],
      externalWrites = []
    page.on("pageerror", (error) => pageErrors.push(error.message))
    page.on("request", (request) => {
      if (
        request.method() !== "GET" &&
        request.method() !== "HEAD" &&
        !request.url().startsWith(new URL(url).origin)
      )
        externalWrites.push(request.method() + " " + request.url())
    })
    try {
      const response = await page.goto(url, { waitUntil: "networkidle" })
      assert.equal(response.status(), 200)
      const gallery = page.getByRole("combobox", { name: "화면 예제" })
      assert.equal(await gallery.getAttribute("data-slot"), "select-trigger")
      await gallery.click()
      await page.getByRole("option", { name: title, exact: true }).click()
      await page.waitForURL(
        (next) => next.searchParams.get("component") === slug
      )
      const demo = page.locator('[data-ui-demo="' + slug + '"]')
      await demo.waitFor()
      await demo.locator("> :not([role=status])").first().waitFor()
      await page.waitForLoadState("networkidle")
      await run(page, demo)
      if (out) await page.screenshot({ path: out + "/" + slug + ".png" })
      await page.getByRole("button", { name: "목록으로", exact: true }).click()
      await gallery.waitFor()
      assert.deepEqual(pageErrors, [])
      assert.deepEqual(externalWrites, [])
      console.log("PASS", slug, title)
    } catch (error) {
      failed++
      console.error("FAIL", slug, error.message)
      if (out) await page.screenshot({ path: out + "/" + slug + "-failed.png" })
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
process.exitCode = failed ? 1 : 0
