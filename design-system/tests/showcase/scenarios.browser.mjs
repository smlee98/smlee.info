// With the dev server already running, set COMPONENTS_URL as needed and run:
// node design-system/tests/showcase/scenarios.browser.mjs [optional scenario slugs].
import assert from "node:assert/strict"
import { mkdirSync } from "node:fs"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const require = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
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
  ["blocks", "scenario-account", "로그인과 회원가입", account],
  ["blocks", "form", "프로필 수정", profile],
  ["templates", "scenario-dashboard", "프로젝트 대시보드", dashboard],
  ["blocks", "table", "기간별 작업 내역", table],
  ["templates", "kanban", "칸반 보드", kanban],
  ["templates", "scenario-assistant", "AI 어시스턴트", assistant],
  ["blocks", "scenario-preferences", "모바일 알림 설정", preferences],
  ["blocks", "scenario-save", "저장과 확인", save],
]
const selected = process.argv.slice(2)
assert.ok(
  selected.every((key) => flows.some(([, slug]) => slug === key)),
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
async function linkedProject(page, demo) {
  const button = (root, name) => root.getByRole("button", { name, exact: true })
  const board = page.locator('[data-template="kanban"]')
  const assistant = page.locator('[data-template="scenario-assistant"]')
  const chart = demo.getByRole("group", { name: "일별 가입 추이" })
  await demo.getByRole("heading", { name: /가입 합계 344\s*명/ }).waitFor()
  await chart.press("ArrowLeft")
  assert.match(await chart.getByRole("status").innerText(), /68명/)
  assert.match(await demo.getByLabel("선택 날짜").innerText(), /23일/)
  await chart.press("Enter")
  await page.waitForURL((next) => next.searchParams.get("day") === "2026-12-22")
  await button(demo, "작업 보기").click()
  await board.getByRole("heading", { name: /22일 작업 2건/ }).waitFor()
  await page.waitForURL(
    (next) => next.searchParams.get("component") === "kanban"
  )
  await page.goBack()
  await demo.waitFor()
  assert.match(await demo.getByLabel("선택 날짜").innerText(), /22일/)
  await button(demo, "작업 보기").click()
  await button(board, "가입 안내 문구 검토 이동").press("Enter")
  assert.equal(
    await page
      .getByRole("menuitem", { name: "할 일 → 완료" })
      .getAttribute("aria-disabled"),
    "true"
  )
  await page.getByRole("menuitem", { name: "할 일 → 진행 중" }).press("Enter")
  await button(board, "되돌리기").click()
  const card = board.locator('[data-open-task="welcome"]:visible')
  await card.and(page.locator(":focus")).waitFor()
  await card.click()
  const detail = page.getByRole("dialog")
  await button(detail, "승인 요청하고 검토하기").click()
  const approve = button(assistant, "승인하고 반영")
  await approve.waitFor()
  await button(assistant, "1번 문장 편집").click()
  await assistant
    .getByLabel("1번 문장 수정")
    .fill("가입한 주소로 보낸 메일에서 이메일을 인증해 주세요.")
  await assistant.getByText(/저장하면 v1 승인 요청이 만료/).waitFor()
  assert.equal(await approve.count(), 0)
  await button(assistant, "새 버전 저장").click()
  await assistant.getByText(/v1 승인 요청은 만료/).waitFor()
  assert.equal(await approve.count(), 0)
  await button(assistant, "승인 요청").click()
  await approve.evaluate((el) => {
    el.click()
    el.click()
  })
  await button(assistant, "보드에서 보기").waitFor()
  const toast = page
    .locator("[data-sonner-toast][data-visible=true]")
    .filter({ hasText: "가입 안내 문구를 시연 화면에 반영했어요." })
  await toast.waitFor()
  assert.equal(await toast.count(), 1)
  assert.equal(
    await toast.evaluate(
      (node) => node.closest("[data-sonner-toaster]").dataset.yPosition
    ),
    "bottom"
  )
  await button(assistant, "보드에서 보기").click()
  assert.match(await card.innerText(), /반영 완료/)
  await button(board, "개요").click()
  await demo.getByRole("heading", { name: /남은 검토 0건/ }).waitFor()
  await demo.getByRole("heading", { name: /가입 합계 344\s*명/ }).waitFor()
  await button(page, "예제 초기화").click()
  await button(page, "시연 초기화").click()
  await demo.getByRole("heading", { name: /남은 검토 1건/ }).waitFor()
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
  assert.equal(await page.locator("[data-sonner-toast]").count(), 0)
  await drawer.getByRole("button", { name: "저장", exact: true }).tap()
  await drawer.waitFor({ state: "hidden" })
  assert.match(await open.textContent(), /일주일에 한 번/)
  await expectToast(demo, "알림 설정을 저장했어요.")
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
  await expectToast(demo, "작업 알림을 껐어요.")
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

  const button = (name) => demo.getByRole("button", { name, exact: true })
  const log = demo.getByRole("log")
  const input = demo.getByRole("textbox")
  await demo.getByRole("radio", { name: "첫 문장만 남기기" }).check()
  await button("계속").click()
  const saved = demo.getByRole("button", { name: /이 대화에 남긴 초안/ })
  await saved.click()
  const draft = saved.locator("..")
  await draft.getByText(/주문서에 최근 배송지/).waitFor()
  assert.doesNotMatch(await draft.innerText(), /디자인팀/)
  await saved.click()

  await page.setViewportSize({ width: 320, height: 720 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await button("모델: Fast").click()
  await page.getByRole("button", { name: /Max.*배경/ }).click()
  await button("모델: Max").waitFor()
  await demo.locator("input[type=file]").setInputFiles({
    name: "release-notes-for-a-very-long-project-name.md",
    mimeType: "text/markdown",
    buffer: Buffer.from("sample"),
  })
  await input.fill("배포 공지를 써 줘")
  await input.press("Enter")
  await button("응답 중지").click()
  await demo.getByText("응답을 중지했어요.", { exact: true }).first().waitFor()
  await button("다시 시도").click()
  await log.getByText(/이번 주 달라진 점/).waitFor()
  await log.evaluate((el) => {
    el.scrollTop = 0
  })
  await button("최근 메시지로 이동").waitFor()
  await log.getByText(/주소 입력에 걸리는 시간/).waitFor()
  await button("건너뛰기").waitFor()
  assert.equal(
    await log.evaluate((el) => el.scrollTop),
    0,
    "do not follow while reading older replies"
  )
  await button("최근 메시지로 이동").click()
  await page.waitForFunction(() => {
    const el = document.querySelector('[role="log"]')
    return el && el.scrollHeight - el.scrollTop - el.clientHeight < 2
  })
  assert.ok(await demo.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await button("건너뛰기").click()
  await log.getByText("초안을 남기지 않았어요.").waitFor()
  await button("새 대화").click()
  assert.equal(await log.count(), 0)
  await button("로컬 예제 안내").click()
  await page.getByRole("button", { name: "연결 오류 시연" }).click()
  await log.getByText(/답변을 받지 못했어요/).waitFor()
  await button("다시 시도").click()
  await button("건너뛰기").waitFor()
  assert.equal(await log.locator("[data-speaker=user]").count(), 1)
  assert.equal(await log.locator("[data-speaker=assistant]").count(), 1)
  await page.setViewportSize({ width: 1280, height: 900 })
}

async function save(page, demo) {
  const responseMode = demo.getByRole("combobox", { name: "예제 응답" })
  const state = demo.getByRole("status")
  await demo.getByRole("tab", { name: "이메일", exact: true }).click()
  const comments = demo.getByRole("switch", { name: "새 댓글", exact: true })
  assert.equal(await comments.getAttribute("aria-checked"), "false")
  await comments.press("Space")
  assert.equal(await comments.getAttribute("aria-checked"), "true")
  await responseMode.click()
  await page.getByRole("option", { name: "저장 실패", exact: true }).click()
  await demo.getByRole("button", { name: "저장하기", exact: true }).click()
  await state.getByText("저장하지 못했어요. 다시 시도해 주세요.").waitFor()
  await responseMode.click()
  await page.getByRole("option", { name: "즉시 응답", exact: true }).click()
  await demo.getByRole("button", { name: "저장하기", exact: true }).click()
  await expectToast(demo, "알림 설정을 저장했어요.", "저장했어요")
  assert.ok(
    await demo
      .getByRole("button", { name: "저장하기", exact: true })
      .isEnabled()
  )
  assert.equal(await comments.getAttribute("aria-checked"), "true")
}

let failed = 0
try {
  for (const [section, slug, title, run] of flows) {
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
      const galleryUrl = new URL(url)
      galleryUrl.pathname =
        galleryUrl.pathname.replace(/\/$/, "") + "/" + section
      galleryUrl.search = ""
      // Retired block previews keep their deep links, not a second gallery card.
      const entry = new URL(galleryUrl)
      if (section === "blocks") entry.searchParams.set("component", slug)
      const response = await page.goto(entry.href, {
        waitUntil: "domcontentloaded",
      })
      assert.equal(response.status(), 200)
      await page.locator('[data-gallery-ready="true"]').waitFor()
      const caption = page.locator(
        '[data-showcase-item="' + slug + '"] .showcase-caption'
      )
      if (section !== "blocks") await caption.click()
      await page.waitForURL(
        (next) =>
          next.pathname === galleryUrl.pathname &&
          next.searchParams.get("component") === slug
      )
      const demo = page.locator('[data-ui-demo="' + slug + '"]')
      await demo.waitFor()
      await demo.locator("> :not([role=status])").first().waitFor()
      await page.waitForLoadState("networkidle")
      if (slug === "scenario-dashboard") await linkedProject(page, demo)
      if (section === "templates") {
        // Run the original standalone scenarios in addition to the connected project.
        await demo
          .getByRole("button", { name: "개별 예제", exact: true })
          .click()
        await demo.getByRole("button", { name: "연결된 화면 보기" }).waitFor()
      }
      await run(page, demo)
      if (out) await page.screenshot({ path: out + "/" + slug + ".png" })
      await page.getByRole("button", { name: "목록으로", exact: true }).click()
      await page.waitForURL(galleryUrl.href)
      if (section === "blocks") {
        await page.getByRole("searchbox", { name: "블록 검색" }).waitFor()
        assert.equal(await caption.count(), 0)
      } else await caption.waitFor()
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
