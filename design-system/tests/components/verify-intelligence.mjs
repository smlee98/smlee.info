import assert from "node:assert/strict"
import fs from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const browser = await launchBrowser(process.env.BROWSER_EXECUTABLE)
const base = process.env.DESIGN_SYSTEM_URL || "http://127.0.0.1:3174"
const out = process.env.SML_EVIDENCE || ".omx/hero/intelligence-local"
await fs.mkdir(out, { recursive: true })
const catalog = JSON.parse(
  await fs.readFile(
    new URL("../../../src/features/system/data/catalog.json", import.meta.url),
    "utf8"
  )
).filter((item) => ["AI", "음성"].includes(item.group))
const errors = []
let page
async function visit(slug) {
  const res = await page.goto(
    base +
      (slug === "approval-card"
        ? "/components?component="
        : "/components/view/") +
      slug
  )
  assert.equal(res.status(), 200)
  const demo = page.locator("[data-ui-demo='" + slug + "']")
  // The gallery gates the example on a client intersection; wait past both placeholders.
  await demo
    .locator(".showcase-detail > :is(div,article,form,section)")
    .first()
    .waitFor()
  if (slug === "audio-player")
    await page.waitForFunction(
      () =>
        document.querySelector("[data-slot=audio-player] audio")?.duration ===
        12
    )
  if (process.argv.includes("--interactions-only"))
    console.log("exercise", slug)
  return demo
}
try {
  for (const mode of process.argv.includes("--interactions-only")
    ? []
    : ["light", "dark"]) {
    page = await browser.newPage({
      viewport:
        mode === "dark"
          ? { width: 390, height: 900 }
          : { width: 1280, height: 900 },
      colorScheme: mode,
      permissions: ["clipboard-read", "clipboard-write"],
    })
    page.on("pageerror", (error) => errors.push(error.message))
    await page.addInitScript(
      (theme) => localStorage.setItem("theme", theme),
      mode
    )
    for (const { slug } of catalog) {
      const demo = await visit(slug)
      assert.equal(
        await page
          .locator("html")
          .evaluate((el) => el.classList.contains("dark")),
        mode === "dark"
      )
      const sizes = await demo.evaluate((el) => ({
        content: el.scrollWidth,
        box: el.clientWidth,
        window: window.innerWidth,
        page: document.documentElement.scrollWidth,
      }))
      assert.ok(
        sizes.content <= sizes.box + 1 && sizes.page <= sizes.window + 1,
        slug + " overflows: " + JSON.stringify(sizes)
      )
      await demo.screenshot({ path: out + "/" + slug + "-" + mode + ".jpg" })
      if (mode === "light") {
        const source = await page.request.get(
          base + "/r/demo-" + slug + ".json"
        )
        assert.ok(source.ok(), slug + " source not served")
        assert.match(
          (await source.json()).files[0].content,
          /export default function Example/
        )
      }
      console.log(mode, slug)
    }
    await page.close()
  }
  page = await browser.newPage({
    permissions: ["clipboard-read", "clipboard-write"],
  })
  page.on("pageerror", (error) => errors.push(error.message))
  const button = (name) => page.getByRole("button", { name, exact: true })
  const status = (value) =>
    page.getByRole("status").filter({ hasText: value }).first().waitFor()
  let d = await visit("agent-progress")
  await d.getByRole("button", { name: "작업 시작", exact: true }).click()
  await d.getByRole("button", { name: "중단", exact: true }).click()
  await d.getByRole("list").getByText("· 중단", { exact: true }).waitFor()
  await d.getByRole("button", { name: "오류 표시" }).click()
  await d.getByRole("list").getByText("· 오류", { exact: true }).waitFor()
  d = await visit("approval-card")
  await d.getByText(/다음 단계에서 발송을 승인해요/).waitFor()
  assert.ok(await button("계속").isDisabled())
  await button("오류 재현").click()
  await page.getByRole("radio", { name: /요약만/ }).check()
  await button("계속").press("Enter")
  const review = page.getByRole("alertdialog")
  await review.getByText(/출시 일정과 담당자 요약만 보내요/).waitFor()
  await review.getByRole("button", { name: "취소" }).click()
  await button("계속").and(page.locator(":focus")).waitFor()
  await button("계속").press("Enter")
  const send = review.getByRole("button", { name: "승인하고 모의 발송" })
  await send.press("Enter")
  const outcome = d.getByRole("status")
  await outcome
    .filter({ hasText: "처리 중" })
    .and(page.locator(":focus"))
    .waitFor()
  await outcome.filter({ hasText: "다시 시도" }).waitFor()
  await button("계속").and(page.locator(":focus")).waitFor()
  await button("계속").press("Enter")
  await send.press("Enter")
  await outcome
    .filter({ hasText: "승인됨" })
    .and(page.locator(":focus"))
    .waitFor()
  await button("다시 시작").press("Enter")
  await button("오류 재현").and(page.locator(":focus")).waitFor()
  assert.ok(await button("계속").isDisabled())
  d = await visit("chain-of-thought")
  await page.getByRole("button", { name: /공개 작업 단계/ }).press("Space")
  await d.getByText("공개 문서를 찾았어요.", { exact: false }).waitFor()
  d = await visit("chat-attachment")
  await button("미리보기").click()
  await d
    .getByText("첫 주 베타 피드백을 반영했어요.", { exact: true })
    .waitFor()
  await button("오류 상태 보기").click()
  await status("업로드를 완료하지 못했어요.")
  await button("지난 분기 요약.md 제거").click()
  await button("샘플 복원").click()
  d = await visit("chat-conversation")
  await button("이전 기록 보기").click()
  await d.getByText(/지난 대화 · 초안을/).waitFor()
  await page
    .getByRole("textbox", { name: "무엇이든 물어보세요" })
    .fill("브라우저 댓글")
  await button("메시지 보내기").click()
  await page
    .getByRole("article", { name: "AI", exact: true })
    .getByText(/^좋아요/)
    .waitFor()
  await button("응답 중지").click()
  await d.getByText(/중지됨/).waitFor()
  d = await visit("chat-list-view")
  await page.getByRole("searchbox", { name: "대화 검색" }).fill("고객")
  await page.getByRole("button", { name: /고객 피드백 검토 이번 달/ }).click()
  await button("고객 피드백 검토 제거").click()
  await d.getByText("검색 결과가 없어요.", { exact: true }).waitFor()
  await visit("chat-loader")
  await button("응답 시연").click()
  await button("응답 중지").click()
  await button("응답 시연").click()
  await status("답변을 기다리고 있어요.")
  await page.getByText("필요한 내용부터 정리했어요.").waitFor()
  await visit("chat-message")
  assert.equal(
    await page.getByRole("article", { name: "나", exact: true }).count(),
    1
  )
  assert.equal(
    await page.getByRole("article", { name: "AI", exact: true }).count(),
    1
  )
  d = await visit("chat-message-actions")
  const firstReply = d.getByRole("article").first()
  const replyAction = (name) =>
    firstReply.getByRole("button", { name, exact: true })
  await replyAction("응답 복사").click()
  await expectToast(d, "응답을 복사했어요.", "복사했어요.")
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /요점을 한 줄/
  )
  await replyAction("도움이 됨").click()
  assert.equal(
    await replyAction("도움이 됨").getAttribute("aria-pressed"),
    "true"
  )
  await replyAction("다시 생성").click()
  await d.getByText(/바로 실행할 수/).waitFor()
  d = await visit("chat-source")
  await button("React API").click()
  await page.getByRole("link", { name: "출처 열기" }).click()
  await d.getByText(/컴포넌트의 메모리는 상태/).waitFor()
  await page.keyboard.press("Escape")
  await page
    .getByRole("link", { name: "출처 열기" })
    .waitFor({ state: "hidden" })
  await page.waitForFunction(
    () => document.activeElement?.textContent?.trim() === "React API"
  )
  assert.ok(
    await button("React API").evaluate((e) => e === document.activeElement)
  )
  d = await visit("chat-tool")
  await page.getByRole("button", { name: /일정 조회/ }).click()
  await d.locator("code").filter({ hasText: "milestone" }).waitFor()
  await d.getByRole("button", { name: "코드 복사" }).click()
  await expectToast(d, "코드를 복사했어요.", "복사했어요")
  await button("실패").click()
  await d.getByText("일정을 불러오지 못했어요.").waitFor()
  await button("완료").click()
  await d.locator("code").filter({ hasText: "milestone" }).waitFor()
  d = await visit("code-block")
  await d.getByRole("button", { name: "코드 복사", exact: true }).click()
  await expectToast(d, "코드를 복사했어요.", "복사했어요")
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /function greet/
  )
  d = await visit("loader")
  const loader = d.locator("[data-slot=chat-loader]")
  assert.equal(await loader.count(), 1)
  assert.equal(
    await loader.evaluate((el) => el.getAnimations({ subtree: true }).length),
    0
  )
  await button("시연 시작").click()
  await page.waitForFunction(
    () =>
      document
        .querySelector("[data-slot=chat-loader]")
        ?.getAnimations({ subtree: true }).length > 0
  )
  await button("정지").click()
  d = await visit("markdown")
  await d.getByRole("button", { name: "코드 복사" }).click()
  await expectToast(d, "코드를 복사했어요.", "복사했어요")
  await d.getByRole("link", { name: "공식 문서를 참고해요" }).click()
  await d.getByText(/문서 요약:/).waitFor()
  await d
    .getByRole("region", { name: "마크다운 표" })
    .getByRole("table")
    .waitFor()
  await visit("model-selector")
  await button("모델: Compass Fast").click()
  await page.getByRole("searchbox", { name: "모델 검색" }).fill("max")
  await page.getByRole("button", { name: /Compass Max/ }).click()
  await button("모델: Compass Max").waitFor()
  d = await visit("prompt-input")
  const prompt = page.getByRole("textbox", { name: "무엇이든 물어보세요" })
  await prompt.fill("한글 문장")
  await prompt.dispatchEvent("compositionstart")
  await prompt.press("Enter")
  assert.equal(
    await page.getByRole("button", { name: "응답 중지", exact: true }).count(),
    0
  )
  await prompt.dispatchEvent("compositionend")
  await prompt.press("Shift+Enter")
  assert.match(await prompt.inputValue(), /\n/)
  await prompt.press("Enter")
  await expectToast(d, "예시 메시지를 받았어요.")
  assert.doesNotMatch(await d.innerText(), /한글 문장/)
  await visit("prompt-suggestion")
  await button("제품 출시 체크리스트를 만들어 줘").click()
  assert.equal(await prompt.inputValue(), "제품 출시 체크리스트를 만들어 줘")
  await button("전송 설정").click()
  await button("전송 오류 재현").click()
  await button("메시지 보내기").click()
  await d.getByRole("status").filter({ hasText: /다시/ }).waitFor()
  assert.equal(await prompt.inputValue(), "제품 출시 체크리스트를 만들어 줘")
  d = await visit("reasoning")
  await page.getByRole("button", { name: /작업 요약/ }).click()
  await d.getByText(/공개된 파일 3개/).waitFor()
  await visit("text-shimmer")
  assert.equal(
    await page
      .locator("[data-slot=text-shimmer]")
      .evaluate((el) => el.getAnimations().length),
    0
  )
  await button("준비 시작").click()
  await page.waitForFunction(
    () =>
      document.querySelector("[data-slot=text-shimmer]")?.getAnimations()
        .length === 1
  )
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.waitForFunction(
    () =>
      document.querySelector("[data-slot=text-shimmer]")?.getAnimations()
        .length === 0
  )
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await button("완료 보기").click()
  await status("준비를 마쳤어요.")
  d = await visit("audio-player")
  const audio = d.locator("audio")
  await page.waitForFunction(
    () =>
      document.querySelector("[data-slot=audio-player] audio")?.duration === 12
  )
  await page.waitForFunction(
    () =>
      !document.querySelector("[data-slot=audio-player] input[type=range]")
        ?.disabled
  )
  await button("재생").click()
  await page.waitForFunction(() => {
    const player = document.querySelector("[data-slot=audio-player]")
    const audio = player?.querySelector("audio")
    const svg = player?.querySelector("[data-slot=waveform] svg")
    const progress =
      Number(svg?.querySelector("clipPath rect")?.getAttribute("width")) /
      (svg?.viewBox.baseVal.width || 1)
    return (
      audio?.currentTime > 0.3 &&
      progress > 0 &&
      Math.abs(progress * audio.duration - audio.currentTime) < 0.12
    )
  })
  await button("일시정지").click()
  assert.ok(await audio.evaluate((el) => el.paused))
  await page.getByRole("slider", { name: "재생 위치" }).press("End")
  await page.waitForFunction(
    () =>
      document.querySelector("[data-slot=audio-player] audio")?.currentTime > 11
  )
  await button("음소거").click()
  assert.ok(await audio.evaluate((el) => el.muted))
  await visit("mic-selector")
  await page.getByRole("combobox", { name: "마이크 선택" }).press("Enter")
  await page.getByRole("option", { name: "헤드셋 마이크" }).click()
  assert.match(
    await page.getByRole("combobox", { name: "마이크 선택" }).innerText(),
    /헤드셋/
  )
  await button("기기 없음").click()
  assert.equal(
    await page.getByRole("combobox", { name: "마이크 선택" }).isDisabled(),
    true
  )
  await button("권한 제한").click()
  await button("마이크 찾기").click()
  await status("마이크에 접근하지 못했어요. 권한을 확인해 주세요.")
  await visit("speech-input")
  await button("녹음 시작").click()
  await button("녹음 취소").click()
  assert.equal(await prompt.inputValue(), "")
  await button("녹음 시작").click()
  await button("녹음 완료").click()
  await status("변환 중…")
  await page.waitForFunction(() =>
    document
      .querySelector("[data-slot=prompt-input] textarea")
      ?.value.includes("오늘 논의한")
  )
  assert.match(await prompt.inputValue(), /오늘 논의한/)
  await visit("voice-visualizer")
  await button("샘플 신호 재생").click()
  await status("녹음 중")
  await button("샘플 중지").click()
  await status("대기")
  await visit("waveform")
  await page.getByRole("slider", { name: "재생 위치" }).press("End")
  await page.getByText("0:12 / 0:12", { exact: true }).waitFor()
  assert.deepEqual(errors, [])
  console.log(
    process.argv.includes("--interactions-only")
      ? catalog.length + " samples: interaction and keyboard assertions passed."
      : catalog.length +
          " samples in both themes: rendering, registry, interaction and keyboard assertions passed."
  )
} finally {
  await browser.close()
}
