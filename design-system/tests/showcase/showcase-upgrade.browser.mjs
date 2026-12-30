import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const browser = await launchBrowser()
const errors = []
try {
  for (const width of [1360, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme: width === 320 ? "dark" : "light",
      hasTouch: width === 320,
      permissions: ["clipboard-read", "clipboard-write"],
    })
    page.setDefaultTimeout(15000)
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text())
    })
    const role = (role, name) => page.getByRole(role, { name, exact: true })
    const button = (name) => role("button", name)
    const field = role("searchbox", "컴포넌트 검색")
    await page.addInitScript(() => {
      navigator.clipboard.writeText = async (text) => {
        window.copiedText = text
      }
      navigator.clipboard.readText = async () => window.copiedText ?? ""
    })
    const read = () => page.evaluate(() => navigator.clipboard.readText())
    const code = page.locator(
      ".showcase-doc-resources > .code-panel pre[data-example] code"
    )
    const gallery = page.locator('[data-gallery-ready="true"]')
    const ready = () => gallery.waitFor()
    await page.goto(base, { waitUntil: "domcontentloaded" })
    await ready()
    assert.equal(await gallery.locator('a[href="/foundations"]').count(), 0)
    assert.equal(await button("보관함").count(), 0)
    await page.keyboard.press("/")
    await field.and(page.locator(":focus")).waitFor()
    await field.fill("ㅈㅈㅂㅌ")
    const buttonCaption = page.locator('[data-demo="button"] .showcase-caption')
    await page.waitForURL((url) => url.searchParams.get("q") === "ㅈㅈㅂㅌ")
    assert.equal(await buttonCaption.innerText(), "Button")
    assert.equal(await buttonCaption.locator("mark").count(), 0)
    await field.fill("butotn")
    await buttonCaption.locator("mark").waitFor()
    await field.press("Escape")
    await field.fill("북마크")
    const link = page.locator('[data-demo="toggle-button"] .showcase-caption')
    await link.click()
    await page.waitForURL(
      (u) =>
        u.pathname === "/components/bookmark-button" &&
        u.searchParams.get("q") === "북마크"
    )
    await page.locator('[data-slot="doc-title"]').waitFor()
    await role("region", "미리보기").waitFor()
    assert.equal(await button("즐겨찾기").count(), 0)
    await page
      .locator(".showcase-doc-stage")
      .getByRole("button", { name: "북마크" })
      .click()
    await code.filter({ hasText: '"pressed": "false"' }).waitFor()
    await button("링크 복사").click()
    await page
      .getByRole("button", { name: "링크 복사" })
      .locator(".lucide-check")
      .waitFor()
    const share = new URL(await read())
    assert.equal(share.pathname, "/components/bookmark-button")
    assert.ok(share.searchParams.get("settings"))
    assert.equal(share.searchParams.has("q"), false)
    await button("목록으로").click()
    await link.and(page.locator(":focus")).waitFor()
    assert.equal(await field.inputValue(), "북마크")
    await page.goto(share.href)
    await code.filter({ hasText: '"pressed": "false"' }).waitFor()
    await button("예제 초기화").click()
    await code.filter({ hasText: '"pressed": "true"' }).waitFor()
    await role("radio", "yarn").press("Space")
    await page.goto(base + "/copy-button")
    await ready()
    await page
      .locator("code.showcase-doc-snippet")
      .filter({ hasText: "yarn dlx" })
      .waitFor()
    const tab = role("tab", "copy-button.tsx")
    await tab.click()
    await code.locator(".source-line > span").first().waitFor()
    const raw = await code.textContent()
    assert.match(raw, /CopyExample as default/)
    await page
      .locator(".code-panel")
      .getByRole("button", { name: "코드 복사", exact: true })
      .click()
    await page.locator(".code-panel .lucide-check").waitFor()
    assert.equal(
      (await read()).replaceAll("\r\n", "\n"),
      raw.replaceAll("\r\n", "\n")
    )
    const wrap = button("자동 줄바꿈")
    const before = await wrap.getAttribute("aria-pressed")
    await wrap.click()
    assert.notEqual(await wrap.getAttribute("aria-pressed"), before)
    await button("코드 펼치기").click()
    assert.equal(
      await code.evaluate((el) => getComputedStyle(el.parentElement).maxHeight),
      "none"
    )
    await button("코드 접기").click()
    await role("tab", "예제.tsx").click()
    await page
      .getByRole("textbox", { name: "복사할 문구" })
      .fill("private text /? ")
    await button("링크 복사").click()
    await page
      .getByRole("button", { name: "링크 복사" })
      .locator(".lucide-check")
      .waitFor()
    assert.equal(await read(), base + "/copy-button")
    await button("목록으로").click()
    await field.waitFor()
    assert.deepEqual(
      await page.evaluate(() => [
        localStorage.getItem("showcase:saved"),
        localStorage.getItem("showcase:history"),
      ]),
      [null, null]
    )
    await field.clear()
    await page.locator('[data-demo="button"] .showcase-caption').click()
    await page.locator("#component-heading").focus()
    const next = await page
      .locator('nav[aria-label="목록 순서로 이동"] a[rel=next]')
      .getAttribute("href")
    await page.keyboard.press("ArrowRight")
    await page.waitForURL(new URL(next, base).href)
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1
      )
    )
    console.log(
      "PASS",
      width,
      "search, MDX, settings, back, no library storage, manager, code files, clipboard, keys"
    )
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
