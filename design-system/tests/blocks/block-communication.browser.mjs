import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://localhost:3000"
const out = ".omx/block-communication"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const button = (view, name) => view.getByRole("button", { name, exact: true })
await mkdir(out, { recursive: true })
try {
  for (const [width, colorScheme] of [
    [1440, "light"],
    [320, "dark"],
  ]) {
    const compact = width < 500
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme,
      isMobile: compact,
      hasTouch: compact,
      permissions: ["clipboard-read", "clipboard-write"],
      reducedMotion: compact ? "reduce" : "no-preference",
    })
    const errors = []
    p.setDefaultTimeout(12000)
    p.on("pageerror", (e) => errors.push(e.message))
    p.on("request", (r) => {
      if (
        ["POST", "PUT", "PATCH", "DELETE"].includes(r.method()) &&
        !r.url().includes("/__nextjs")
      )
        errors.push(r.url())
    })
    const click = (el) => (compact ? el.tap() : el.click())
    const fit = async (el) =>
      assert.ok(
        await el.evaluate(
          (node) =>
            node.scrollWidth <= node.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth + 1
        )
      )
    async function open(slug) {
      const r = await p.goto(
        site + "/components/blocks?component=block-" + slug,
        { waitUntil: "domcontentloaded", timeout: 40000 }
      )
      assert.equal(r.status(), 200)
      const panel = p.locator('[data-block-preview="' + slug + '"]')
      await panel.waitFor()
      await fit(panel)
      return panel
    }
    const snap = async (view, name) => {
      await view.evaluate((e) => e.scrollIntoView({ block: "center" }))
      await view.screenshot({
        path: out + "/" + name + "-" + width + ".png",
        animations: "disabled",
      })
    }
    const inbox = await open("inbox")
    const unread = inbox.getByRole("tab", { name: /읽지 않음/ })
    await click(unread)
    await click(inbox.getByRole("button", { name: /서아님이 나를 언급/ }))
    await inbox.getByText(/빈 화면의 안내/).waitFor()
    await inbox.getByRole("status").getByText("읽지 않은 알림 1개").waitFor()
    await click(inbox.getByRole("button", { name: /서아님이 나를 언급/ }))
    await inbox
      .getByRole("button", { name: /문서 검토를 요청/ })
      .and(p.locator(":focus"))
      .waitFor()
    assert.equal(await inbox.getByRole("listitem").count(), 1)
    await click(button(inbox, "모두 읽기"))
    await inbox.getByText("읽지 않은 알림이 없어요.").waitFor()
    await click(button(inbox, "되돌리기"))
    assert.equal(await inbox.getByRole("listitem").count(), 1)
    await snap(inbox, "inbox")
    const comments = await open("comments")
    const field = comments.getByRole("textbox", { name: "댓글 내용" })
    await click(button(comments, "댓글 남기기"))
    await comments.getByRole("alert").waitFor()
    const like = button(comments, "김서아 댓글에 좋아요")
    await click(like)
    assert.equal(await like.getAttribute("aria-pressed"), "true")
    await field.fill("처음 작성한 댓글")
    const target = button(comments, "김서아 댓글에 답글")
    await click(target)
    await field.fill("임시 답글")
    await click(button(comments, "취소"))
    await target.and(p.locator(":focus")).waitFor()
    assert.equal(await field.inputValue(), "처음 작성한 댓글")
    await click(button(comments, "댓글 남기기"))
    await comments.getByText("처음 작성한 댓글", { exact: true }).waitFor()
    await click(button(comments, "처음 작성한 댓글 수정"))
    await field.fill("수정할 문장")
    await click(button(comments, "취소"))
    assert.equal(
      await comments.getByText("처음 작성한 댓글", { exact: true }).count(),
      1
    )
    await click(button(comments, "처음 작성한 댓글 수정"))
    await field.fill("수정한 댓글")
    await click(button(comments, "수정 저장"))
    await comments.getByText("수정한 댓글", { exact: true }).waitFor()
    await click(target)
    await field.fill("답글 피드백")
    await click(button(comments, "답글 남기기"))
    await comments.getByText("답글 피드백", { exact: true }).waitFor()
    await field.and(p.locator(":focus")).waitFor()
    await button(comments, "댓글 남기기").waitFor()
    await fit(comments)
    await snap(comments, "comments")
    const conversations = await open("conversations")
    const search = conversations.getByRole("searchbox", { name: "대화 검색" })
    await search.fill("없는 대화")
    await conversations
      .getByText("검색 결과가 없어요.", { exact: true })
      .waitFor()
    assert.equal(
      await conversations.locator("[data-chat-id]:visible").count(),
      0
    )
    assert.equal(await search.inputValue(), "없는 대화")
    await search.fill("출시")
    await click(
      conversations.getByRole("button", { name: /출시 준비 체크리스트/ })
    )
    const manage = button(conversations, "출시 준비 관리")
    await click(manage)
    await click(p.getByRole("menuitem", { name: "대화 고정" }))
    await conversations
      .getByRole("heading", { name: "고정 · 출시 준비" })
      .waitFor()
    await click(manage)
    await click(p.getByRole("menuitem", { name: "대화 보관" }))
    await search.and(p.locator(":focus")).waitFor()
    await click(conversations.getByRole("tab", { name: /보관함/ }))
    await click(
      conversations.getByRole("button", { name: /출시 준비 체크리스트/ })
    )
    await click(manage)
    await click(p.getByRole("menuitem", { name: "대화 복구" }))
    await conversations.getByText("대화가 없어요.").waitFor()
    await click(conversations.getByRole("tab", { name: "받은 대화" }))
    await search.fill("")
    await snap(conversations, "conversations")
    const sharing = await open("sharing")
    const member = sharing.getByRole("combobox", { name: "작업실 멤버" })
    await member.fill("박하린")
    await click(p.getByRole("option", { name: /박하린/ }))
    await click(button(sharing, "추가"))
    await expectToast(sharing, "박하린님을 추가했어요.")
    const role = sharing.getByRole("combobox", { name: "박하린 권한" })
    await click(role)
    await click(p.getByRole("option", { name: "편집", exact: true }))
    assert.equal(await role.innerText(), "편집")
    await role.and(p.locator(":focus")).waitFor()
    assert.equal(await button(sharing, "김서아 권한 제거").count(), 0)
    await click(button(sharing, "박하린 권한 제거"))
    await member.and(p.locator(":focus")).waitFor()
    const copyLink = button(sharing, "링크 복사")
    await click(copyLink)
    await expectToast(sharing, "예시 공유 링크를 복사했어요.")
    await copyLink.and(p.locator(":focus")).waitFor()
    assert.equal(
      await p.evaluate(() => navigator.clipboard.readText()),
      "https://example.com/studio/release-notes"
    )
    await fit(sharing)
    await snap(sharing, "sharing")
    assert.deepEqual(errors, [])
    console.log(
      "PASS",
      width,
      colorScheme,
      "inbox read/undo, comment/reply/reaction and edit, pin/archive/restore, role and clipboard"
    )
    await p.close()
  }
} finally {
  await browser.close()
}
