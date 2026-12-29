import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const site = process.env.SITE_URL ?? "http://localhost:3000"
const dir = ".omx/block-review"
await mkdir(dir, { recursive: true })
const button = (el, name) => el.getByRole("button", { name, exact: true })

async function run(width, colorScheme) {
  const mobile = width < 500
  const p = await browser.newPage({
    colorScheme,
    viewport: { width, height: 920 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: mobile ? "reduce" : "no-preference",
  })
  const errors = []
  const click = (locator) => (mobile ? locator.tap() : locator.click())
  p.setDefaultTimeout(12000)
  p.on("pageerror", (e) => errors.push(e.message))
  p.on("request", (r) => {
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(r.method()) &&
      !r.url().includes("/__nextjs")
    )
      errors.push(r.url())
  })
  const fit = async (view) => {
    assert.ok(
      await view.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1
      )
    )
  }
  async function open(name) {
    await p.goto(site + "/components/blocks?component=block-" + name, {
      waitUntil: "domcontentloaded",
      timeout: 40000,
    })
    const view = p.locator('[data-block-preview="' + name + '"]')
    await view.waitFor()
    await view.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
    await fit(view)
    return view
  }
  const shot = (view, name) =>
    view.screenshot({
      path: dir + "/" + name + "-" + width + ".png",
      animations: "disabled",
    })
  const first = await open("first-record")
  const dialog = p.getByRole("dialog")
  const list = first.getByRole("list", { name: "작업실 자료" })
  const add = button(first, "새 자료 만들기")
  await first.getByText("아직 자료가 없어요", { exact: true }).waitFor()
  await shot(first, "first-record-empty")
  await click(add)
  const name = dialog.getByRole("textbox", { name: "자료 이름" })
  await name.and(p.locator(":focus")).waitFor()
  await click(button(dialog, "만들기"))
  await dialog.getByRole("alert").waitFor()
  await name.fill("작성 중인 자료")
  await click(button(dialog, "취소"))
  await add.and(p.locator(":focus")).waitFor()
  await click(add)
  assert.equal(await name.inputValue(), "")
  const record = "새 디자인 검토"
  await name.fill(record)
  await click(button(dialog, "만들기"))
  await list.getByText(record).waitFor()
  await first
    .getByRole("heading", { name: "내 자료" })
    .and(p.locator(":focus"))
    .waitFor()
  await click(button(list, record + " 삭제"))
  await first.getByText("아직 자료가 없어요", { exact: true }).waitFor()
  await click(button(first, "예제 불러오기"))
  assert.equal(await list.getByRole("listitem").count(), 2)
  await click(first.getByText("파일에서 가져오기", { exact: true }))
  const file = first.locator('input[type="file"]')
  await file.setInputFiles({
    name: "문서.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("title"),
  })
  await first.getByText(/지원하지 않는 파일 형식/).waitFor()
  assert.equal(await list.getByRole("listitem").count(), 2)
  await file.setInputFiles({
    name: "업무-기록.md",
    mimeType: "text/markdown",
    buffer: Buffer.from("# 업무 기록"),
  })
  await list.getByText("업무-기록.md").waitFor()
  await fit(first)
  await shot(first, "first-record-list")

  const conflict = await open("save-conflict")
  await shot(conflict, "save-conflict-default")
  const draft = conflict.getByRole("textbox")
  const original = await draft.inputValue()
  const edited = original + " 공지는 제가 올릴게요."
  await draft.fill(edited)
  const compare = button(conflict, "두 버전 비교")
  const save = button(dialog, "선택한 버전 저장")
  const local = dialog.getByRole("radio", { name: "내 초안" })
  const latest = dialog.getByRole("radio", { name: "최신본" })
  await click(compare)
  assert.ok(await save.isDisabled())
  await dialog.getByText(edited, { exact: true }).waitFor()
  await click(latest)
  await click(button(dialog, "취소"))
  await compare.and(p.locator(":focus")).waitFor()
  assert.equal(await draft.inputValue(), edited)
  await click(compare)
  assert.equal(await latest.getAttribute("aria-checked"), "false")
  await click(local)
  await fit(dialog)
  await shot(dialog, "save-conflict-compare")
  await click(save)
  await dialog.getByRole("alert").getByText("저장하지 못했어요").waitFor()
  assert.equal(await local.getAttribute("aria-checked"), "true")
  await click(button(dialog, "다시 저장"))
  await expectToast(conflict, "내 초안을 저장했어요.")
  await conflict.getByText("저장한 내용 · 내 초안").waitFor()
  assert.equal(await draft.inputValue(), edited)
  await draft.and(p.locator(":focus")).waitFor()
  await click(button(conflict, "다시 체험하기"))
  assert.equal(await draft.inputValue(), original)
  await click(compare)
  await click(latest)
  await click(save)
  await dialog.getByRole("alert").waitFor()
  await click(button(dialog, "다시 저장"))
  await expectToast(conflict, "최신본을 가져왔어요.")
  await conflict.getByText("저장한 내용 · 최신본").waitFor()
  assert.match(await draft.inputValue(), /오후 3시/)
  await fit(conflict)
  assert.deepEqual(errors, [])
  console.log(
    "PASS",
    width,
    colorScheme,
    "empty, create and reset, local file validation, versions, cancel, failure and retry, focus"
  )
  await p.close()
}
try {
  await run(1440, "light")
  await run(320, "dark")
} finally {
  await browser.close()
}
