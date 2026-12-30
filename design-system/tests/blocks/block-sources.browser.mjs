import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const out = process.env.SOURCE_BLOCK_CAPTURES ?? ".omx/block-review"
const base = process.env.SITE_URL ?? "http://localhost:3000"
const browser = await launchBrowser()
await mkdir(out, { recursive: true })

try {
  for (const [width, colorScheme] of [
    [1440, "light"],
    [320, "dark"],
  ]) {
    const mobile = width < 600
    const page = await browser.newPage({
      viewport: { width, height: 920 },
      colorScheme,
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: "reduce",
      permissions: ["clipboard-read", "clipboard-write"],
    })
    const writes = []
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("request", (req) => {
      if (
        !["GET", "HEAD", "OPTIONS"].includes(req.method()) &&
        !req.url().startsWith(base + "/__nextjs")
      )
        writes.push(req.url())
    })
    const activate = (locator) => (mobile ? locator.tap() : locator.click())
    page.setDefaultTimeout(15000)
    async function open(slug) {
      const response = await page.goto(base + "/components/blocks/" + slug, {
        waitUntil: "domcontentloaded",
      })
      assert.equal(response.status(), 200)
      const block = page.locator('[data-block-preview="' + slug + '"]')
      await block.waitFor()
      return block
    }
    async function inspect(block, slug) {
      await block.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" })
      )
      assert.ok(
        await block.evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth + 1
        ),
        slug + " overflows"
      )
      await block.screenshot({
        path: out + "/source-" + slug + "-" + width + ".png",
        animations: "disabled",
      })
    }
    const cited = await open("cited-answer")
    const current = cited.getByRole("region", { name: "선택한 출처" })
    const qa = cited.getByRole("button", {
      name: "출처 2: QA 인수인계",
      exact: true,
    })
    const missing = cited.getByRole("button", {
      name: "출처 3: 전체 공개 일정",
      exact: true,
    })
    await activate(cited.getByRole("button", { name: /출처 1:/ }))
    assert.match(await current.locator("mark").innerText(), /내부 테스트 계정/)
    if (mobile) await activate(qa)
    else await qa.press("Enter")
    assert.equal(await qa.getAttribute("aria-pressed"), "true")
    assert.match(await current.locator("mark").innerText(), /주소가 유지/)
    await inspect(cited, "cited")
    await activate(missing)
    await current.getByText(/뒷받침하는 원문을 찾지 못했어요/).waitFor()
    assert.equal(await current.locator("mark").count(), 0)
    await inspect(cited, "missing")
    await activate(current.getByRole("button", { name: "출처 정보" }))
    await page.getByText("확인된 원문이 없어요.", { exact: true }).waitFor()
    assert.equal(await page.getByRole("link", { name: "출처 열기" }).count(), 0)

    const tool = await open("tool-history")
    const detail = tool.getByRole("region", { name: "호출 상세" })
    const retry = detail.getByRole("button", {
      name: "일정 다시 불러오기",
      exact: true,
    })
    assert.match(await detail.locator("pre").innerText(), /unavailable/)
    assert.ok(
      await retry.evaluate((node) => {
        const json = node.closest("section").querySelector("pre")
        return (
          node.compareDocumentPosition(json) & Node.DOCUMENT_POSITION_FOLLOWING
        )
      })
    )
    await inspect(tool, "failed")
    await activate(detail.getByRole("tab", { name: "입력", exact: true }))
    const displayed = await detail.locator("pre").innerText()
    assert.deepEqual(JSON.parse(displayed), {
      tool: "find_schedule",
      filter: "next_release",
      access_token: "[가림]",
    })
    await activate(
      detail.getByRole("button", { name: "코드 복사", exact: true })
    )
    await expectToast(detail, "코드를 복사했어요.", "복사했어요")
    assert.equal(
      (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
        "\r\n",
        "\n"
      ),
      displayed
    )
    await activate(retry)
    const saved = detail
      .getByRole("status")
      .filter({ hasText: "관련 기록 1건" })
    await saved.waitFor()
    if (!mobile) await saved.and(page.locator(":focus")).waitFor()
    await activate(detail.getByRole("tab", { name: "출력", exact: true }))
    assert.deepEqual(JSON.parse(await detail.locator("pre").innerText()), {
      status: "ok",
      matched: 1,
    })
    await inspect(tool, "retried")
    await activate(tool.getByRole("button", { name: /변경 내역 찾기/ }))
    assert.equal(JSON.parse(await detail.locator("pre").innerText()).matched, 3)
    await activate(
      tool.getByRole("button", { name: "도구 사용 범위", exact: true })
    )
    await tool.getByText(/문서를 수정하거나 공유하지 않아요/).waitFor()
    assert.deepEqual(errors, [])
    assert.deepEqual(writes, [])
    await page.close()
    console.log(
      "PASS",
      width,
      colorScheme,
      "citations, missing source, masked clipboard, tool retry and response"
    )
  }
} finally {
  await browser.close()
}
