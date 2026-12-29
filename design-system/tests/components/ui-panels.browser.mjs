// Run from the workspace with Next dev already listening.
// This independently exercises browser examples using the existing Playwright install.
import assert from "node:assert/strict"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")

const address = process.env.FILM_BASE_URL || "http://127.0.0.1:3174"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  colorScheme: "dark",
  reducedMotion: "reduce",
  hasTouch: true,
})
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
page.setDefaultTimeout(8000)
page.setDefaultNavigationTimeout(45000)
async function demo(slug) {
  const url = new URL("/components", address)
  url.searchParams.set("component", slug)
  assert.equal(
    (await page.goto(url.href, { waitUntil: "domcontentloaded" }))?.ok(),
    true,
    slug
  )
  const section = page.locator(`[data-ui-demo="${slug}"]`)
  await section.waitFor()
  // The gallery demos load React.lazy chunks. Let Next complete the development hydration pass.
  await page.waitForLoadState("networkidle")
  return section
}

async function verifyAgenda(d) {
  const rail = d.locator('[data-slot="agenda-list"] [data-agenda-day]')
  assert.equal(await rail.count(), 7)
  await rail.last().press("ArrowRight")
  await d
    .getByRole("button", { name: /12월 28일/ })
    .and(page.locator(":focus"))
    .waitFor()
  await page.keyboard.press("ArrowLeft")
  await d
    .getByRole("button", { name: /12월 27일/ })
    .and(page.locator(":focus"))
    .waitFor()
  await d.getByRole("button", { name: "달력 열기" }).tap()
  await page.getByRole("dialog", { name: "날짜 선택" }).waitFor()
  await page.keyboard.press("Escape")
  await d.getByRole("button", { name: "24일" }).tap()
  await d.getByText("팀 점심").filter({ visible: true }).waitFor()
  await d.getByRole("button", { name: "25일" }).tap()
  await d.getByText("일정이 없어요").waitFor()
  await d.getByRole("button", { name: "이전 날짜" }).tap()
  await d.getByText("팀 점심").filter({ visible: true }).waitFor()
  await d.getByLabel("일정 날짜").fill("2026-12-23")
  await d.getByText("주간 미팅").filter({ visible: true }).waitFor()
  const viewport = page.viewportSize()
  try {
    await page.setViewportSize({ width: 1440, height: 960 })
    const grid = d.getByRole("region", { name: "주간 시간표" })
    await grid.waitFor()
    const day = grid.getByRole("button", { name: /12월 23일/ })
    assert.equal(await day.getAttribute("aria-pressed"), "true")
    assert.equal(await grid.locator("[data-agenda-day]").count(), 7)
    await grid
      .getByText("10:00", { exact: true })
      .filter({ visible: true })
      .first()
      .waitFor()
    await grid.getByText("한 주 계획", { exact: true }).waitFor()
    await day.press("ArrowRight")
    await grid
      .getByRole("button", { name: /12월 24일/ })
      .and(page.locator(":focus"))
      .waitFor()
    await page.keyboard.press("End")
    await grid
      .getByRole("button", { name: /12월 27일/ })
      .and(page.locator(":focus"))
      .waitFor()
    await page.keyboard.press("ArrowRight")
    await grid
      .getByRole("button", { name: /12월 28일/ })
      .and(page.locator(":focus"))
      .waitFor()
    await grid.getByText("주간 회고", { exact: true }).waitFor()
    await grid.getByRole("button", { name: "다음 주" }).tap()
    await grid.getByText("이 주에는 표시할 일정이 없어요.").waitFor()
    await grid.getByRole("button", { name: "이전 주" }).tap()
    await grid.getByText("주간 회고", { exact: true }).waitFor()
    await grid.getByRole("button", { name: "이전 주" }).tap()
    await grid.getByText("한 주 계획", { exact: true }).waitFor()
    await d.getByRole("button", { name: "목록", exact: true }).tap()
    await d.getByLabel("일정 날짜").waitFor()
    assert.equal(await d.getByLabel("일정 날짜").inputValue(), "2026-12-21")
  } finally {
    if (viewport) await page.setViewportSize(viewport)
  }
}

async function run() {
  const tabs = await demo("tabs")
  await tabs.getByRole("tab", { name: "홈" }).focus()
  await page.keyboard.press("ArrowRight")
  assert.equal(
    await tabs
      .getByRole("tab", { name: "최근 본 프로젝트" })
      .getAttribute("aria-selected"),
    "true"
  )
  assert.ok(
    parseFloat(
      await tabs
        .locator("[data-slot=tabs-indicator]")
        .evaluate((n) => n.style.getPropertyValue("--active-width"))
    ) > 0
  )
  for (const [slug, label] of [
    ["popover", "최근 수정순"],
    ["modal", "프로필 보기"],
  ]) {
    const card = await demo(slug)
    const button = card.getByRole("button", { name: label })
    await button.tap()
    const dialog = page.getByRole("dialog")
    await dialog.waitFor()
    assert.equal(
      await dialog.evaluate((n) => getComputedStyle(n).animationName),
      "none"
    )
    await page.keyboard.press("Escape")
    await dialog.waitFor({ state: "detached" })
    await button.and(page.locator(":focus")).waitFor()
  }

  const accordion = await demo("accordion")
  await accordion.getByText(/공유 링크는/).tap()
  await accordion.getByText(/가진 멤버만/).waitFor()

  const sheet = await demo("sheet")
  await sheet.getByText("장소 둘러보기").tap()
  const panel = page.getByRole("dialog")
  const handle = panel.getByRole("button", { name: "높이 조절" })
  const initial = (await panel.boundingBox()).height
  await handle.press("ArrowUp")
  await panel.evaluate((node) =>
    node.getAnimations().forEach((animation) => animation.finish())
  )
  assert.ok((await panel.boundingBox()).height > initial)
  const handleBox = await handle.boundingBox()
  await page.mouse.move(
    handleBox.x + handleBox.width / 2,
    handleBox.y + handleBox.height / 2
  )
  await page.mouse.down()
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + 72, {
    steps: 5,
  })
  await page.mouse.up()
  await panel.evaluate((node) =>
    node.getAnimations().forEach((animation) => animation.finish())
  )
  assert.ok(Math.abs((await panel.boundingBox()).height - initial) < 2)
  const nestedTrigger = panel.getByRole("button", { name: "이용 안내" })
  await nestedTrigger.tap()
  const child = page.getByRole("dialog", { name: "이용 안내" })
  await child.waitFor()
  await page.keyboard.press("Escape")
  await child.waitFor({ state: "detached" })
  await panel.waitFor()
  await nestedTrigger.and(page.locator(":focus")).waitFor()
  await page.keyboard.press("Escape")
  await panel.waitFor({ state: "detached" })

  const sheetButton = sheet.getByRole("button", { name: "장소 둘러보기" })
  await sheetButton.tap()
  const lowestHandle = page
    .getByRole("dialog")
    .getByRole("button", { name: "높이 조절" })
  const startBox = await lowestHandle.boundingBox()
  const x = startBox.x + startBox.width / 2
  const y = startBox.y + startBox.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + 105, { steps: 8 })
  await page.mouse.up()
  await page.getByRole("dialog").waitFor({ state: "detached" })
  await sheetButton.and(page.locator(":focus")).waitFor()

  const alert = await demo("alert-dialog")
  await alert.getByText("초안 삭제").tap()
  const a = page.getByRole("alertdialog")
  const cancel = a.getByRole("button", { name: "취소", exact: true })
  await cancel.and(page.locator(":focus")).waitFor()
  const confirm = a.getByRole("button", { name: "삭제", exact: true })
  for (const action of [cancel, confirm]) {
    assert.equal(
      await action.evaluate(
        (el) => getComputedStyle(el, "::before").transitionDuration
      ),
      "0s"
    )
  }
  await confirm.tap()
  await a.waitFor({ state: "detached" })
  await alert
    .getByRole("button", { name: "초안 삭제" })
    .and(page.locator(":focus"))
    .waitFor()
  await expectToast(alert, "예시 초안을 삭제했어요.")

  const toast = await demo("toast")
  await toast.getByRole("button", { name: "보관", exact: true }).tap()
  await page.getByText("보관했어요", { exact: true }).waitFor()
  await page
    .locator("[data-sonner-toast]")
    .getByRole("button", { name: "되돌리기" })
    .tap()
  await page.getByText("보관을 취소했어요", { exact: true }).waitFor()

  const emoji = await demo("emoji-picker")
  await emoji.getByText("이모지 선택").tap()
  await page.getByRole("textbox", { name: "이모지 검색" }).fill("박수")
  await page.getByRole("button", { name: /박수/ }).tap()
  await emoji.getByText("👏").waitFor()

  const dataGrid = await demo("data-grid")
  const sorter = dataGrid.getByRole("button", { name: "이름", exact: true })
  await sorter.focus()
  await page.keyboard.press("ArrowDown")
  assert.equal(
    await dataGrid
      .getByRole("button", { name: "결제 내역 편집" })
      .evaluate((n) => n === document.activeElement),
    true
  )
  await page.keyboard.press("ArrowLeft")
  assert.equal(
    await dataGrid
      .getByRole("checkbox", { name: "결제 내역 선택" })
      .evaluate((n) => n === document.activeElement),
    true
  )
  const columnWidth = dataGrid.getByRole("separator", { name: "이름 열 너비" })
  await columnWidth.press("End")
  assert.equal(await columnWidth.getAttribute("aria-valuenow"), "160")
  await dataGrid.getByRole("button", { name: "결제 내역 편집" }).tap()
  await dataGrid
    .getByRole("textbox", { name: "이름 편집" })
    .fill("결제 내역 확인")
  await dataGrid.getByRole("textbox", { name: "이름 편집" }).press("Enter")
  await dataGrid.getByRole("button", { name: "결제 내역 확인 편집" }).waitFor()
  await dataGrid.getByRole("button", { name: "결제 내역 확인 편집" }).tap()
  await dataGrid.getByRole("textbox", { name: "이름 편집" }).fill("취소 후보")
  await dataGrid
    .getByRole("textbox", { name: "이름 편집" })
    .dispatchEvent("keydown", {
      key: "Enter",
      isComposing: true,
      bubbles: true,
    })
  assert.equal(
    await dataGrid.getByRole("textbox", { name: "이름 편집" }).inputValue(),
    "취소 후보"
  )
  await dataGrid.getByRole("textbox", { name: "이름 편집" }).press("Escape")
  await dataGrid
    .getByRole("button", { name: "결제 내역 확인 편집" })
    .and(page.locator(":focus"))
    .waitFor()
  // A committed edit may sort the row off this page. Keep keyboard focus in the grid.
  await dataGrid.getByRole("button", { name: "결제 내역 확인 편집" }).tap()
  await dataGrid.getByRole("textbox", { name: "이름 편집" }).fill("찾기")
  await dataGrid.getByRole("textbox", { name: "이름 편집" }).press("Enter")
  await dataGrid
    .getByRole("button", { name: "상태", exact: true })
    .and(page.locator(":focus"))
    .waitFor()
  assert.equal(
    await dataGrid.getByRole("button", { name: "찾기 편집" }).count(),
    0
  )
  await dataGrid.getByRole("checkbox", { name: "이 페이지 모두 선택" }).tap()
  await dataGrid.getByText("3개 선택", { exact: true }).waitFor()
  await dataGrid.getByRole("button", { name: "다음 표 페이지" }).tap()
  await dataGrid.getByText("2 / 9", { exact: true }).waitFor()
  await dataGrid.getByText("3개 선택", { exact: true }).waitFor()
  await dataGrid.getByRole("button", { name: "다중 정렬" }).tap()
  await dataGrid.getByRole("button", { name: "상태", exact: true }).tap()
  await dataGrid
    .getByText("이름 오름차순, 상태 오름차순", { exact: true })
    .waitFor()
  await dataGrid.getByText("1 / 9", { exact: true }).waitFor()

  const tree = await demo("file-tree")
  await tree.getByRole("treeitem", { name: "docs" }).focus()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  const file = tree.getByRole("treeitem", { name: "시작하기.md" })
  assert.equal(await file.evaluate((n) => n === document.activeElement), true)
  await page.keyboard.press("Enter")
  assert.equal(await file.getAttribute("aria-selected"), "true")

  const map = await demo("map")
  await map.getByRole("button", { name: "한강공원", exact: true }).last().tap()
  assert.equal(
    await map
      .getByRole("button", { name: "한강공원", exact: true })
      .first()
      .getAttribute("aria-pressed"),
    "true"
  )
  await map.getByRole("button", { name: "확대" }).tap()
  const layer = map.locator("[data-slot=map-layer]")
  const viewport = map.getByRole("group", { name: "지도 이동 및 확대" })
  const matrix = await layer.evaluate(
    (node) => getComputedStyle(node).transform
  )
  await viewport.press("ArrowRight")
  assert.notEqual(
    await layer.evaluate((node) => getComputedStyle(node).transform),
    matrix
  )
  await viewport.press("Home")
  assert.equal(
    await map.getByRole("button", { name: "축소" }).isDisabled(),
    true
  )

  const kanban = await demo("kanban")
  await kanban.getByRole("button", { name: "피드백 정리 아래로 이동" }).tap()
  const backlog = kanban.getByRole("heading", { name: "할 일" }).locator("..")
  assert.match(
    await backlog.getByRole("listitem").first().innerText(),
    /구성 검토/
  )
  await backlog
    .getByText("피드백 정리", { exact: true })
    .dragTo(backlog.getByText("구성 검토", { exact: true }))
  assert.match(
    await backlog.getByRole("listitem").first().innerText(),
    /피드백 정리/
  )
  await kanban.getByRole("button", { name: "피드백 정리 다음 열" }).tap()
  const lane = kanban.getByRole("heading", { name: "진행 중" }).locator("..")
  await lane.getByText("피드백 정리", { exact: true }).waitFor()

  const nominal = {
    breadcrumbs: async (d) => {
      assert.equal(await d.locator('[aria-current="page"]').innerText(), "탐색")
      await d.getByRole("button", { name: "폴더 이동" }).tap()
      await page.getByRole("menuitem", { name: "프로젝트" }).tap()
      await d.getByText("프로젝트").waitFor()
      await d.getByRole("button", { name: "홈" }).tap()
      assert.equal(await d.locator('[aria-current="page"]').innerText(), "처음")
    },
    disclosure: async (d) => {
      await d.getByRole("button", { name: "수수료 내역" }).tap()
      await d.getByText("500원", { exact: true }).waitFor()
    },
    "disclosure-group": async (d) => {
      await d.getByRole("button", { name: "교환과 반품" }).tap()
      await d.getByText(/7일 이내/).waitFor()
      await d.getByText(/이틀 안에/).waitFor()
    },
    link: async (d) => {
      const at = page.url()
      await d.getByRole("link", { name: /버튼 사용법/ }).tap()
      await d.getByText(/한 버튼에는 한 가지 행동/).waitFor()
      assert.equal(page.url(), at)
    },
    pagination: async (d) => {
      await d.getByRole("link", { name: "다음 페이지" }).tap()
      assert.equal(await d.locator('[aria-current="page"]').innerText(), "2")
    },
    drawer: async (d) => {
      await d.getByRole("button", { name: "주문 내역 보기" }).tap()
      await page.getByRole("dialog").getByText("스테인리스 텀블러").waitFor()
      await page.keyboard.press("Escape")
      await page.getByRole("dialog").waitFor({ state: "detached" })
    },
    dropdown: async (d) => {
      await d.getByRole("button", { name: "항목 정리" }).focus()
      await page.keyboard.press("ArrowDown")
      await page.getByRole("menuitem", { name: "즐겨찾기에 추가" }).tap()
      await expectToast(d, "즐겨찾기에 추가했어요.", "즐겨찾기에 등록됨")
      await d.getByRole("button", { name: "항목 정리" }).waitFor()
    },
    tooltip: async (d) => {
      await d.getByRole("button", { name: "자동 저장" }).focus()
      await page.getByRole("tooltip").waitFor()
      await page.keyboard.press("Escape")
      await page.getByRole("tooltip").waitFor({ state: "detached" })
    },
    "app-layout": async (d) => {
      await d.getByRole("button", { name: "일정" }).tap()
      await d.getByText("오늘 일정은 없어요.").waitFor()
    },
    command: async (d) => {
      await d.getByRole("button", { name: "빠른 이동" }).tap()
      const q = page
        .getByRole("dialog")
        .getByRole("combobox", { name: "페이지 찾기" })
      await q.fill("프로젝트")
      await q.press("Enter")
      await d.getByRole("button", { name: "프로젝트" }).waitFor()
    },
    "context-menu": async (d) => {
      await d.getByText("회의 기록").click({ button: "right" })
      await page.getByRole("menuitem", { name: "새 폴더" }).tap()
      await expectToast(d, "새 폴더를 만들었어요.", "새 폴더를 만들었어요")
      await d.getByRole("button", { name: "더보기" }).tap()
      await page.getByRole("menuitem", { name: "새 폴더" }).waitFor()
      await page.keyboard.press("Escape")
    },
    navbar: async (d) => {
      await d.getByRole("button", { name: "메뉴 열기" }).tap()
      assert.equal(
        await page
          .getByRole("dialog")
          .getByRole("button", { name: "컴포넌트" })
          .getAttribute("aria-current"),
        "page"
      )
      await page.keyboard.press("Escape")
      await page.getByRole("dialog").waitFor({ state: "detached" })
    },
    segment: async (d) => {
      await d.getByRole("radio", { name: "월별" }).tap()
      await d.getByText("최근 30일").waitFor()
    },
    sidebar: async (d) => {
      const trigger = d.getByRole("button", { name: "사이드바 토글" })
      const panel = page.getByRole("dialog")
      for (const input of ["tap", "Enter"]) {
        if (input === "tap") await trigger.tap()
        else await trigger.press(input)
        await panel.getByRole("button", { name: "블로그" }).waitFor()
        await page.keyboard.press("Escape")
        await panel.waitFor({ state: "detached" })
        await trigger.and(page.locator(":focus")).waitFor()
      }
    },
    stepper: async (d) => {
      await d.getByRole("button", { name: /검토/ }).tap()
      assert.equal(
        await d
          .getByRole("button", { name: /검토/ })
          .getAttribute("aria-current"),
        "step"
      )
    },
    resizable: async (d) => {
      const divider = d.getByRole("separator")
      const left = d.locator("[data-slot=resizable-panel]").first()
      const start = (await left.boundingBox()).width
      await divider.press("ArrowRight")
      assert.ok((await left.boundingBox()).width > start)
    },
    "action-bar": async (d) => {
      assert.equal(await d.getByRole("button", { name: "보관" }).count(), 1)
      assert.equal(
        await d
          .getByRole("checkbox", { name: "기획 메모", exact: true })
          .isChecked(),
        true
      )
      await d.getByRole("checkbox", { name: "주간 회의록", exact: true }).tap()
      await d.getByRole("button", { name: "보관" }).tap()
      await expectToast(d, "2개 보관했어요.", "2개 보관했어요")
      assert.equal(await d.getByRole("checkbox").count(), 0)
      assert.equal(
        await d
          .getByRole("heading", { name: "최근 문서" })
          .evaluate((node) => node === document.activeElement),
        true
      )
      await d.getByRole("button", { name: "되돌리기" }).tap()
      await expectToast(d, "2개 복원했어요.")
      assert.equal(await d.getByRole("checkbox").count(), 2)
      assert.equal(
        await d
          .getByRole("checkbox", { name: "기획 메모", exact: true })
          .isChecked(),
        false
      )
    },
    agenda: verifyAgenda,
    carousel: async (d) => {
      await d.getByRole("button", { name: "다음 장" }).tap()
      await d.getByText("제주 · 바람 느끼기").waitFor()
      await d.getByRole("button", { name: "서울 · 산책하기" }).tap()
      const slide = d.locator("[data-slot=carousel-slide]")
      const rect = await slide.boundingBox()
      await page.mouse.move(
        rect.x + rect.width * 0.75,
        rect.y + rect.height / 2
      )
      await page.mouse.down()
      await page.mouse.move(
        rect.x + rect.width * 0.25,
        rect.y + rect.height / 2,
        { steps: 8 }
      )
      await page.mouse.up()
      await d.getByText("제주 · 바람 느끼기").waitFor()
    },
    "empty-state": async (d) => {
      await d.getByRole("button", { name: "필터 지우기" }).tap()
      await d.getByRole("status").filter({ hasText: "문서 2개" }).waitFor()
    },
    "floating-toc": async (d) => {
      const link = d.getByRole("link", { name: "사용 방법" })
      await link.tap()
      assert.equal(await link.getAttribute("aria-current"), "location")
      await d.locator('[aria-label="문서"]').press("Home")
      await d
        .getByRole("link", { name: "개요" })
        .and(d.locator('[aria-current="location"]'))
        .waitFor()
    },
    "holo-card": async (d) => {
      const card = d.locator("[data-holo]")
      await card.hover()
      assert.equal(
        await card.evaluate((n) => getComputedStyle(n).backgroundImage),
        "none"
      )
    },
    "hover-card": async (d) => {
      await d.getByRole("button", { name: "이승민 프로필" }).focus()
      await page
        .locator('[data-slot="hover-card-content"]')
        .getByText("프론트엔드 엔지니어", { exact: true })
        .waitFor()
    },
    "item-card": async (d) => {
      await d.getByRole("button", { name: "저장", exact: true }).tap()
      assert.equal(
        await d
          .getByRole("button", { name: "저장됨" })
          .getAttribute("aria-pressed"),
        "true"
      )
    },
    "item-card-group": async (d) => {
      assert.equal(await d.getByRole("listitem").count(), 3)
      await d.getByRole("button", { name: "키 비주얼 선택" }).tap()
      assert.equal(
        await d
          .getByRole("button", { name: "키 비주얼 선택" })
          .getAttribute("aria-pressed"),
        "true"
      )
    },
    kpi: async (d) => await d.getByText("8,240", { exact: true }).waitFor(),
    "kpi-group": async (d) => {
      await d.getByText("+12.4%", { exact: true }).waitFor()
      await d.getByText("-2.5%", { exact: true }).waitFor()
      await d.getByRole("button", { name: "저장 추이" }).tap()
      await d.getByText("저장 · 주별 추이 (건)").waitFor()
      await d.getByText("이번 주", { exact: true }).tap()
      await d.getByText("2,180", { exact: true }).waitFor()
    },
    "list-view": async (d) => {
      await d.getByRole("radio", { name: /박서준/ }).check()
      assert.equal(
        await d.getByRole("radio", { name: /김하늘/ }).isChecked(),
        false
      )
    },
    timeline: async (d) =>
      assert.equal(await d.getByRole("listitem").count(), 3),
    widget: async (d) => {
      await d.getByRole("button", { name: "새로고침" }).tap()
      await d.getByRole("alert").waitFor()
      await d.getByText("할 일 5개 중 3개를 완료했어요.").waitFor()
      await d.getByRole("button", { name: "다시 시도" }).tap()
      await d.getByText("할 일 5개 중 4개를 완료했어요.").waitFor()
    },
  }
  const failed = []
  for (const [slug, test] of Object.entries(nominal)) {
    try {
      await test(await demo(slug))
      console.log("PASS", slug)
    } catch (error) {
      console.error("FAIL", slug, error.message)
      failed.push(slug)
    }
  }
  assert.deepEqual(failed, [])
  assert.deepEqual(errors, [])
  await page.emulateMedia({
    colorScheme: "light",
    reducedMotion: "no-preference",
  })
  const menuDemo = await demo("dropdown")
  await menuDemo.getByRole("button", { name: "항목 정리" }).press("ArrowDown")
  const floating = page.locator('[data-slot="dropdown-menu-content"]')
  await floating.waitFor()
  assert.equal(
    await floating.evaluate((node) => getComputedStyle(node).animationName),
    "ui-floating-in"
  )
  await page.keyboard.press("Escape")
  await floating.waitFor({ state: "detached" })
  const drawerDemo = await demo("drawer")
  await drawerDemo.getByRole("button", { name: "주문 내역 보기" }).tap()
  const previewPanel = page.getByRole("dialog")
  assert.equal(
    await previewPanel.evaluate((node) => getComputedStyle(node).animationName),
    "ui-sheet-in"
  )
  await page.keyboard.press("Escape")
  await previewPanel.waitFor({ state: "detached" })
  console.log(
    "42 gallery flows verified in Chromium: 390px, touch, dark, reduced motion."
  )
}

try {
  if (process.argv.includes("--agenda")) {
    await verifyAgenda(await demo("agenda"))
    assert.deepEqual(errors, [])
    console.log(
      "Agenda responsive list and week grid passed (390px and 1440px)."
    )
  } else await run()
} finally {
  await browser.close()
}
