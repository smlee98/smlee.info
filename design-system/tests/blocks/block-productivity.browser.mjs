import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const base = process.env.SITE_URL ?? "http://localhost:3000"
const dir = ".omx/block-productivity"
await mkdir(dir, { recursive: true })
const browser = await launchBrowser()
const button = (view, name) => view.getByRole("button", { name, exact: true })
try {
  for (const [width, colorScheme] of [
    [1440, "light"],
    [320, "dark"],
  ]) {
    const touch = width < 500
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme,
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: touch ? "reduce" : "no-preference",
    })
    const errors = [],
      writes = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("request", (req) => {
      if (
        ["POST", "PATCH", "PUT", "DELETE"].includes(req.method()) &&
        !req.url().includes("/__nextjs")
      )
        writes.push(req.url())
    })
    page.setDefaultTimeout(12000)
    const click = (element) => (touch ? element.tap() : element.click())
    const dialog = page.getByRole("dialog")
    async function fit(view) {
      assert.ok(
        await view.evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth + 1
        )
      )
    }
    async function open(slug) {
      const res = await page.goto(
        base + "/components/blocks?component=block-" + slug,
        { waitUntil: "domcontentloaded" }
      )
      assert.equal(res.status(), 200)
      const view = page.locator('[data-block-preview="' + slug + '"]')
      await view.waitFor()
      await fit(view)
      return view
    }
    async function shot(view, slug) {
      await view.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" })
      )
      await view.screenshot({
        path: dir + "/" + slug + "-" + width + ".png",
        animations: "disabled",
      })
    }
    const schedule = await open("schedule")
    await click(button(schedule, "다음 날짜"))
    await schedule.getByText("다음 주 계획").waitFor()
    await click(button(schedule, "이전 날짜"))
    await click(button(schedule, "일정 추가"))
    await dialog.getByLabel("일정 이름").fill("콘텐츠 점검")
    await click(button(dialog, "일정 저장"))
    await dialog
      .getByRole("alert")
      .getByText(/겹쳐요/)
      .waitFor()
    const time = dialog.getByRole("textbox", { name: "시작 시간" })
    await time.fill("10:30")
    await time.press("Tab")
    await click(button(dialog, "일정 저장"))
    await dialog.waitFor({ state: "hidden" })
    await schedule
      .getByRole("listitem")
      .filter({ hasText: "콘텐츠 점검" })
      .waitFor()
    await expectToast(schedule, "일정을 추가했어요.")
    await click(button(schedule, "디자인 리뷰 수정"))
    await dialog.getByRole("textbox", { name: "시작 시간" }).fill("08:30")
    await click(button(dialog, "일정 저장"))
    await dialog.waitFor({ state: "hidden" })
    await expectToast(schedule, "일정을 수정했어요.")
    const appointments = schedule.getByRole("listitem")
    assert.equal(await appointments.count(), 3)
    const rescheduled = await appointments.first().innerText()
    assert.match(
      rescheduled,
      /08:30[\s\S]*디자인 리뷰[\s\S]*09:30까지 · 작업실/
    )
    assert.doesNotMatch(rescheduled, /15:00까지/)
    await fit(schedule)
    await shot(schedule, "schedule")
    const tasks = await open("tasks")
    const input = tasks.getByRole("textbox", { name: "새 할 일" })
    await input.fill("카피 개선")
    await click(button(tasks, "할 일 추가"))
    const task = tasks.getByRole("checkbox", { name: "카피 개선" })
    await click(task)
    assert.equal(await task.getAttribute("aria-checked"), "true")
    await click(tasks.getByRole("switch", { name: "완료 숨기기" }))
    await task.waitFor({ state: "hidden" })
    await click(button(tasks, "되돌리기"))
    await task.waitFor()
    assert.equal(await task.getAttribute("aria-checked"), "false")
    await fit(tasks)
    await shot(tasks, "tasks")
    const board = await open("task-board")
    if (touch) {
      await click(button(board, "피드백 정리 이동"))
      await click(page.getByRole("menuitem", { name: "진행 중으로 이동" }))
    } else await button(board, "피드백 정리 다음 열").press("Enter")
    await board
      .locator("footer p")
      .filter({ hasText: "피드백 정리 · 할 일 → 진행 중" })
      .waitFor()
    if (touch) await button(board, "피드백 정리 이동").waitFor()
    else
      await board
        .getByRole("group", { name: "작업 보드" })
        .locator("section")
        .nth(1)
        .getByText("피드백 정리", { exact: true })
        .waitFor()
    await shot(board, "board")
    await click(button(board, "되돌리기"))
    await expectToast(board, "이전 위치로 되돌렸어요.")
    if (touch) await button(board, "피드백 정리 이동").waitFor()
    else
      await board
        .getByRole("group", { name: "작업 보드" })
        .locator("section")
        .first()
        .getByText("피드백 정리", { exact: true })
        .waitFor()
    if (!touch) {
      await board.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" })
      )
      const columns = board
        .getByRole("group", { name: "작업 보드" })
        .locator("section")
      await columns
        .first()
        .getByRole("listitem")
        .filter({ hasText: "피드백 정리" })
        .dragTo(
          columns
            .nth(2)
            .getByRole("listitem")
            .filter({ hasText: "터치 동작 확인" })
        )
      await columns.nth(2).getByText("피드백 정리", { exact: true }).waitFor()
    }
    const explorer = await open("file-explorer")
    await click(button(explorer, "공유 문서"))
    const menu = button(explorer, "팀 규칙.md 작업")
    await click(menu)
    await click(page.getByRole("menuitem", { name: "이름 바꾸기" }))
    const name = dialog.getByRole("textbox", { name: "새 이름" })
    await name.fill("작업실 가이드.md")
    await click(button(dialog, "이름 저장"))
    await dialog
      .getByRole("alert")
      .getByText(/같은 이름/)
      .waitFor()
    await name.fill("협업 규칙.md")
    await click(button(dialog, "이름 저장"))
    await dialog.waitFor({ state: "hidden" })
    await button(explorer, "협업 규칙.md 작업")
      .and(page.locator(":focus"))
      .waitFor()
    await fit(explorer)
    await shot(explorer, "explorer")
    await click(button(explorer, "자료"))
    await button(explorer, "공유 문서").waitFor()
    const notes = await open("notes")
    await notes.getByText(/첫 저장은 실패해요/).waitFor()
    assert.equal(await notes.getByText(/다시 저장/).count(), 0)
    await click(notes.getByRole("radio", { name: "텍스트" }))
    const body = notes.getByRole("textbox", { name: "메모 본문" })
    await body.fill("**검토할 초안**\n\n내용을 유지해요.")
    await click(button(notes, "저장하기"))
    await notes
      .getByRole("alert")
      .getByText(/그대로예요/)
      .waitFor()
    assert.match(await body.inputValue(), /초안/)
    await notes.getByRole("alert").getByText("저장하지 못했어요.").waitFor()
    assert.equal(await button(notes, "다시 저장").count(), 1)
    assert.equal(await notes.getByText(/첫 저장은 실패해요/).count(), 0)
    await shot(notes, "notes-error")
    await click(button(notes, "다시 저장"))
    await expectToast(notes, "메모를 저장했어요.")
    await notes.getByText("최신본", { exact: true }).waitFor()
    assert.equal(
      await notes
        .getByText(/첫 저장은 실패해요|다시 저장해 주세요|저장하지 못했어요/)
        .count(),
      0
    )
    await click(notes.getByRole("radio", { name: "서식 편집" }))
    await notes
      .getByRole("textbox", { name: "메모 본문" })
      .locator("strong")
      .getByText("검토할 초안")
      .waitFor()
    if (touch) {
      const additional = button(notes, "제목")
      assert.equal(await additional.isVisible(), false)
      await click(button(notes, "서식 더보기"))
      await additional.waitFor()
      await click(button(notes, "서식 접기"))
      await additional.waitFor({ state: "hidden" })
    }
    await fit(notes)
    await shot(notes, "notes")
    assert.deepEqual(errors, [])
    assert.deepEqual(writes, [])
    console.log(
      "PASS",
      width,
      colorScheme,
      "schedule, tasks, board, file explorer, notes"
    )
    await page.close()
  }
} finally {
  await browser.close()
}
