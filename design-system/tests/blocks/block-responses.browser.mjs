import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const browser = await launchBrowser()
const site = process.env.SITE_URL ?? "http://localhost:3000"
const dir = ".omx/block-review"
await mkdir(dir, { recursive: true })
const button = (el, name) => el.getByRole("button", { name, exact: true })

async function run(width, colorScheme) {
  const mobile = width < 500
  const p = await browser.newPage({
    colorScheme,
    permissions: ["clipboard-read", "clipboard-write"],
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
    await p.goto(site + "/components/blocks/" + name, {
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
  const compare = await open("answer-comparison")
  const pick = (letter) =>
    mobile
      ? button(compare, letter + " 선택")
      : compare.getByRole("radio", { name: letter + " 선택" })
  const read = (letter) =>
    click(compare.getByRole("tab", { name: "답변 " + letter }))
  assert.equal(await button(compare, "도움이 됨").count(), 0)
  await click(pick("A"))
  await button(compare, "도움이 됨").first().waitFor()
  if (mobile) {
    await read("B")
    assert.equal(await pick("B").getAttribute("aria-pressed"), "false")
    await read("A")
    assert.equal(
      await button(compare, "A 선택됨").getAttribute("aria-pressed"),
      "true"
    )
    await read("B")
    await click(pick("B"))
  } else {
    await p.keyboard.down("ArrowRight")
    await pick("B").and(p.locator(':focus[aria-checked="true"]')).waitFor()
    await p.keyboard.up("ArrowRight")
    assert.equal(await pick("A").getAttribute("aria-checked"), "false")
    assert.equal(await pick("B").getAttribute("aria-checked"), "true")
  }
  const copied = compare.getByRole("article", { name: "답변 B" })
  await click(compare.getByRole("button", { name: "응답 복사" }).last())
  await compare
    .getByRole("button", { name: "응답 복사" })
    .last()
    .locator(".lucide-check")
    .waitFor()
  await expectToast(compare, "응답을 복사했어요.", "복사했어요.")
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    await copied.innerText()
  )
  await fit(compare)
  await shot(compare, "answer-comparison")

  const draft = await open("draft-review")
  const field = draft.getByRole("textbox")
  const original = await field.inputValue()
  const oldText = await draft.locator("del").innerText()
  const replacement = await draft.locator("ins").innerText()
  const apply = button(draft, "제안 적용")
  await field.fill("직접 작성한 내용")
  assert.equal(await apply.count(), 0)
  const edited = "주문해 주셔서 감사해요. " + original
  await field.fill(edited)
  await shot(draft, "draft-review")
  await click(apply)
  assert.equal(await field.inputValue(), edited.replace(oldText, replacement))
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  await click(button(draft, "되돌리기"))
  assert.equal(await field.inputValue(), edited)
  await click(button(draft, "거절"))
  await draft.getByText("원문을 유지했어요.").waitFor()
  assert.equal(await field.inputValue(), edited)
  await click(button(draft, "되돌리기"))
  await apply.waitFor()
  await fit(draft)

  await p.addInitScript(() => {
    window.micRequests = 0
    navigator.mediaDevices.getUserMedia = async () => {
      window.micRequests++
      throw new Error("Unexpected capture")
    }
  })
  const voice = await open("voice-query")
  const device = voice.getByRole("combobox", { name: "마이크 선택" })
  await click(device)
  await click(p.getByRole("option", { name: "헤드셋 마이크" }))
  assert.match(await device.innerText(), /헤드셋/)
  const question = voice.getByRole("textbox")
  const send = button(voice, "메시지 보내기")
  const start = button(voice, "녹음 시작")
  const label = voice.getByText("예시 음성 시작", { exact: true })
  await label.waitFor()
  const bounds = await label.boundingBox()
  const x = bounds.x + bounds.width / 2
  const y = bounds.y + bounds.height / 2
  assert.ok(
    await start.evaluate(
      (element, point) =>
        element.contains(document.elementFromPoint(point.x, point.y)),
      { x, y }
    )
  )
  assert.ok(await send.isDisabled())
  await question.fill("기획팀")
  await click(start)
  assert.ok(await send.isDisabled())
  await click(button(voice, "녹음 취소"))
  assert.equal(await question.inputValue(), "기획팀")
  await click(start)
  await voice
    .locator('[data-slot="voice-visualizer"]')
    .getByText(/0:0[1-9]/)
    .waitFor()
  await fit(voice)
  await shot(voice, "voice-recording")
  await click(button(voice, "녹음 완료"))
  await start.waitFor()
  assert.match(await question.inputValue(), /^기획팀 이번 주/)
  const corrected = "이번 주 기획팀 할 일을 정리해 줘."
  await question.fill(corrected)
  await shot(voice, "voice-query")
  await click(send)
  await voice.getByText(corrected).waitFor()
  assert.equal(await question.inputValue(), "")
  await question.fill("두 번째 질문")
  await click(send)
  await voice.getByText("두 번째 질문").waitFor()
  assert.equal(await p.evaluate(() => window.micRequests), 0)
  await fit(voice)
  assert.deepEqual(errors, [])
  console.log(
    "PASS",
    width,
    colorScheme,
    "answers, choice vs preview, clipboard, draft changes and undo, silent dictation, cancel, review, manual entry"
  )
  await p.close()
}
try {
  await run(1440, "light")
  await run(320, "dark")
} finally {
  await browser.close()
}
