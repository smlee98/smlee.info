import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const site = process.env.SITE_URL ?? "http://localhost:3000"
const out = ".omx/block-management"
const b = await launchBrowser()
const button = (scope, name) => scope.getByRole("button", { name, exact: true })

await mkdir(out, { recursive: true })
try {
  for (const [width, theme] of [
    [1440, "light"],
    [320, "dark"],
  ]) {
    const mobile = width < 500
    const p = await b.newPage({
      viewport: { width, height: 900 },
      colorScheme: theme,
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: mobile ? "reduce" : "no-preference",
    })
    const errors = []
    const writes = []
    p.on("pageerror", (error) => errors.push(String(error)))
    p.on("request", (r) => {
      if (
        ["POST", "PUT", "PATCH", "DELETE"].includes(r.method()) &&
        !r.url().includes("/__nextjs")
      )
        writes.push(r.url())
    })
    const click = (locator) => (mobile ? locator.tap() : locator.click())
    p.setDefaultTimeout(12000)
    async function open(slug) {
      const response = await p.goto(site + "/components/blocks/" + slug, {
        waitUntil: "domcontentloaded",
      })
      if (response) assert.equal(response.status(), 200)
      const panel = p.locator('[data-block-preview="' + slug + '"]')
      await panel.waitFor()
      await fit(panel)
      return panel
    }
    async function fit(panel) {
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        )
      )
      assert.ok(
        await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)
      )
      assert.ok(
        await panel
          .locator('[data-slot="table-container"]')
          .evaluateAll((nodes) =>
            nodes.every((el) => el.scrollWidth <= el.clientWidth + 1)
          )
      )
    }
    async function shot(panel, name) {
      await panel.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" })
      )
      await panel.screenshot({
        path: out + "/" + name + "-" + width + ".png",
        animations: "disabled",
      })
    }
    const records = await open("records")
    const create = button(records, "새 자료 만들기")
    await click(create)
    const prompt = p.getByRole("dialog", { name: "새 자료 만들기" })
    await click(button(prompt, "만들기"))
    await prompt.getByText("자료 이름을 입력해 주세요.").waitFor()
    await prompt.getByRole("textbox").fill("주간 새 자료")
    await click(button(prompt, "만들기"))
    const search = records.getByRole("searchbox", { name: "자료 이름 검색" })
    await search.fill("찾을 수 없는 자료")
    await records.getByText("0건", { exact: true }).waitFor()
    await search.fill("주간 새 자료")
    await records.getByText("1건", { exact: true }).waitFor()
    if (!(await button(records, "주간 새 자료 삭제").isVisible()))
      await click(button(records, "주간 새 자료 상세"))
    await click(button(records, "주간 새 자료 삭제"))
    await records.getByText("0건", { exact: true }).waitFor()
    await search.fill("")
    await click(button(records, "다음 페이지"))
    await records.getByText("사용자 인터뷰", { exact: true }).waitFor()
    await click(button(records, "사용자 인터뷰 상세"))
    await records.getByText("인터뷰 참가자와 일정을 조율하고 있어요.").waitFor()
    await click(button(records, "작업"))
    assert.equal(
      await records
        .getByRole("columnheader", { name: "작업", exact: true })
        .getAttribute("aria-sort"),
      "ascending"
    )
    await click(button(records, "기간 선택"))
    const picker = p.getByRole("dialog", { name: "기간 선택" })
    const first = picker.getByLabel("시작일", { exact: true })
    const last = picker.getByLabel("종료일", { exact: true })
    await first.fill("2026-12-01")
    await first.press("Tab")
    await last.fill("2026-12-31")
    await last.press("Tab")
    await p.keyboard.press("Escape")
    await records.getByText("5건", { exact: true }).waitFor()
    await fit(records)
    await shot(records, "records")
    await click(button(records, "기간 지우기"))
    await click(button(records, "기간 선택"))
    await first.fill("2027-01-01")
    await first.press("Tab")
    await p.keyboard.press("Escape")
    await records
      .getByText("이 기간에는 작업이 없어요.", { exact: true })
      .waitFor()
    await click(button(records, "전체 내역 보기"))
    await records.getByText("8건", { exact: true }).waitFor()

    const filters = await open("saved-filters")
    await click(button(filters, "조건 편집"))
    const editor = p.getByRole("dialog", { name: "필터 조건" })
    await click(editor.getByRole("checkbox", { name: "진행 중", exact: true }))
    await click(button(editor, "저장하고 적용"))
    await editor.getByRole("alert").waitFor()
    await editor.getByRole("textbox", { name: "필터 이름" }).fill("마감 확인")
    await click(button(editor, "저장하고 적용"))
    const preset = button(filters, "마감 확인")
    await preset.waitFor()
    assert.equal(await preset.getAttribute("aria-pressed"), "true")
    await shot(filters, "filters")
    await click(button(filters, "마감 확인 삭제"))
    assert.equal(await preset.count(), 0)
    await button(filters, "되돌리기").and(p.locator(":focus")).waitFor()
    await click(button(filters, "되돌리기"))
    await button(filters, "조건 편집").and(p.locator(":focus")).waitFor()
    await preset.waitFor()
    await click(button(filters, "담당자 정하기"))
    await click(button(filters, "담당자 없음 조건 해제"))
    assert.equal(
      await button(filters, "담당자 정하기").getAttribute("aria-pressed"),
      "false"
    )

    const input = await open("import-data")
    await input.locator('input[type="file"]').setInputFiles({
      name: "invalid.csv",
      mimeType: "text/csv",
      buffer: Buffer.from('제목,이메일\n"닫히지 않음'),
    })
    await input
      .getByRole("alert")
      .getByText("닫히지 않은 따옴표가 있어요.")
      .waitFor()
    await click(button(input, "예시 파일 사용"))
    assert.equal(
      await input.getByRole("textbox", { name: "1행 작업 이름" }).inputValue(),
      "디자인, 검토"
    )
    await click(
      input.getByRole("combobox", { name: "담당자 이메일에 연결할 열" })
    )
    await click(p.getByRole("option", { name: "제목", exact: true }))
    await input.getByText("두 항목에 서로 다른 열을 연결해 주세요.").waitFor()
    await click(
      input.getByRole("combobox", { name: "담당자 이메일에 연결할 열" })
    )
    await click(p.getByRole("option", { name: "이메일", exact: true }))
    await click(button(input, "확인할 값으로 이동"))
    const emailIssue = input.getByRole("textbox", { name: "2행 담당자 이메일" })
    assert.equal(await emailIssue.getAttribute("aria-invalid"), "true")
    const hint = input.getByText("name@example.com처럼 입력해 주세요.")
    await hint.waitFor()
    assert.equal(
      await emailIssue.getAttribute("aria-describedby"),
      await hint.getAttribute("id")
    )
    await input
      .getByRole("textbox", { name: "2행 담당자 이메일" })
      .and(p.locator(":focus"))
      .waitFor()
    await fit(input)
    await shot(input, "csv")
    await input
      .getByRole("textbox", { name: "2행 담당자 이메일" })
      .fill("harin@example.com")
    await hint.waitFor({ state: "hidden" })
    assert.equal(await emailIssue.getAttribute("aria-invalid"), "false")
    await click(button(input, "3개 가져오기"))
    await input.getByText("3개 작업을 가져왔어요.", { exact: true }).waitFor()
    await click(button(input, "다시 체험하기"))
    await input.getByText("CSV에서 작업 목록 만들기").waitFor()

    const history = await open("history")
    await click(history.getByRole("combobox", { name: "수정한 사람" }))
    await click(p.getByRole("option", { name: "김서아" }))
    assert.equal(
      await history.getByText("공유 범위 수정", { exact: true }).count(),
      0
    )
    const timeline = history.getByRole("button", { name: /검토 일정 변경/ })
    await click(timeline)
    const compare = p.getByRole("dialog", { name: "검토 일정 변경" })
    await compare.getByText("금요일 오전에 검토할게요.").waitFor()
    await compare.getByText("월요일 오전에 검토할게요.").waitFor()
    await click(button(compare, "이전 버전 복원"))
    await click(button(compare, "비교로 돌아가기"))
    await p.keyboard.press("Escape")
    await timeline.and(p.locator(":focus")).waitFor()
    await click(timeline)
    await click(button(compare, "이전 버전 복원"))
    await click(button(compare, "복원 확정"))
    await expectToast(history, "‘검토 일정 변경’ 변경 전으로 되돌렸어요.")
    await history.getByText("복원한 내용", { exact: true }).waitFor()
    await history
      .getByText("금요일 오전에 검토할게요.", { exact: true })
      .waitFor()
    await shot(history, "history")
    assert.deepEqual(errors, [])
    assert.deepEqual(writes, [])
    console.log(
      "PASS",
      width,
      theme,
      "record filters/pagination/sort, preset save/apply/delete/undo, CSV parsing/mapping/correction, revision compare/restore"
    )
    await p.close()
  }
} finally {
  await b.close()
}
