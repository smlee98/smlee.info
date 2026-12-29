import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const out = ".omx/block-review"
const capture = process.env.BLOCK_AI_CAPTURE === "1"
if (capture) await mkdir(out, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})

async function assess(page, block, slug, width) {
  const widths = await block.evaluate((el) => [
    el.scrollWidth,
    el.clientWidth,
    document.documentElement.scrollWidth,
    innerWidth,
  ])
  assert.ok(widths[0] <= widths[1] + 1, slug + " overflows its card")
  assert.ok(widths[2] <= widths[3] + 1, slug + " overflows the viewport")
  if (capture)
    await block.screenshot({ path: out + "/ai-" + slug + "-" + width + ".png" })
}

try {
  for (const [width, color] of [
    [1440, "light"],
    [320, "dark"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 960 },
      colorScheme: color,
      reducedMotion: "reduce",
      isMobile: width < 640,
      hasTouch: width < 640,
    })
    page.on("dialog", (dialog) => void dialog.dismiss())
    const errors = []
    const writes = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("request", (r) => {
      if (
        ["POST", "PUT", "PATCH", "DELETE"].includes(r.method()) &&
        !r.url().startsWith(site + "/_next/")
      )
        writes.push(r.url())
    })
    const visit = (slug) =>
      page.goto(site + "/components/blocks?component=block-" + slug, {
        waitUntil: "domcontentloaded",
      })
    await visit("composer")
    const composer = page.getByRole("region", {
      name: "문서 어시스턴트",
      exact: true,
    })
    await composer.waitFor()
    await assess(page, composer, "composer", width)
    const text = composer.getByRole("textbox", { name: "초안을 요청해 보세요" })
    await composer.getByRole("button", { name: "회의 내용 요약" }).click()
    assert.match(await text.inputValue(), /회의 내용을 요약/)
    assert.ok(await text.evaluate((el) => el.matches(":focus")))
    await composer.getByRole("button", { name: "모델: Fast" }).click()
    await page.getByRole("button", { name: /Review/ }).click()
    const fileChooser = page.waitForEvent("filechooser")
    await composer.getByRole("button", { name: "파일 첨부" }).click()
    await (
      await fileChooser
    ).setFiles({
      name: "회의 메모.txt",
      mimeType: "text/plain",
      buffer: Buffer.from(
        "This file content must not become part of the prompt."
      ),
    })
    const remove = composer.getByRole("button", { name: "회의 메모.txt 제거" })
    await remove.waitFor()
    await remove.click()
    await remove.waitFor({ state: "detached" })
    await text.press("Enter")
    const stop = composer.getByRole("button", { name: "응답 중지" })
    await stop.click()
    await composer.getByText("응답을 중지했어요.").waitFor()
    await composer
      .getByRole("button", { name: "다시 시도", exact: true })
      .click()
    await composer.getByText("초안을 만들었어요.").waitFor()
    await composer.getByText(/검토할 점: 배송지가 두 개 이상/).waitFor()
    assert.ok(!(await composer.textContent()).includes("This file content"))
    await assess(page, composer, "composer-result", width)

    await visit("execution")
    const agent = page.getByRole("region", {
      name: "배포 노트 자동화",
      exact: true,
    })
    await agent.waitFor()
    await assess(page, agent, "execution", width)
    await agent.getByRole("button", { name: "작업 시작", exact: true }).click()
    await agent.getByRole("button", { name: "작업 중단", exact: true }).click()
    await agent.getByText("작업을 중단했어요. 공유된 내용은 없어요.").waitFor()
    await agent.getByRole("button", { name: "다시 시작", exact: true }).click()
    await agent
      .getByRole("radiogroup", { name: "어디까지 공유할까요?" })
      .waitFor()
    assert.ok(
      await agent
        .getByRole("button", { name: "계속", exact: true })
        .isDisabled()
    )
    await assess(page, agent, "execution-review", width)
    await agent.getByRole("button", { name: "건너뛰기", exact: true }).click()
    await agent.getByText("공유하지 않았어요.", { exact: true }).waitFor()
    await agent.getByRole("button", { name: "다시 시작", exact: true }).click()
    await agent.getByRole("radio", { name: /초안 전체 공유/ }).click()
    const approve = agent.getByRole("button", { name: "계속", exact: true })
    await approve.click()
    await agent.getByText("처리하지 못했어요. 다시 시도해 주세요.").waitFor()
    assert.equal(await agent.getByText("팀 작업실 · 공유됨").count(), 0)
    await approve.click()
    await agent.getByText("초안 전체를 공유했어요.").waitFor()
    await assess(page, agent, "execution-saved", width)
    await agent.getByRole("button", { name: "공유 취소", exact: true }).click()
    await agent.getByText("공유를 취소했어요.").waitFor()
    assert.deepEqual(errors, [])
    assert.deepEqual(writes, [])
    console.log(
      "PASS AI blocks",
      width,
      color,
      "model, file, Enter, stop, retry, approval, rejection, undo, no network writes or overflow"
    )
    await page.close()
  }
} finally {
  await browser.close()
}
