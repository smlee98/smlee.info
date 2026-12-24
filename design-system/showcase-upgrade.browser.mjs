import assert from "node:assert/strict"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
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
    const read = () => page.evaluate(() => navigator.clipboard.readText())
    const code = page.locator("pre[data-example] code")
    const ready = () => page.locator('[data-gallery-ready="true"]').waitFor()
    await page.goto(base, { waitUntil: "domcontentloaded" })
    await ready()
    await page.keyboard.press("/")
    await field.and(page.locator(":focus")).waitFor()
    await field.fill("ㅈㅈㅂㅌ")
    await page.locator('[data-demo="button"] .showcase-caption mark').waitFor()
    await field.fill("butotn")
    await page.locator('[data-demo="button"] [lang=en] mark').waitFor()
    await field.press("Escape")
    await field.fill("북마크")
    const link = page.locator('[data-demo="bookmark-button"] .showcase-caption')
    await link.click()
    await page.waitForURL(
      (u) =>
        u.pathname === "/components/bookmark-button" &&
        u.searchParams.get("q") === "북마크"
    )
    await page.locator('[data-slot="doc-title"]').waitFor()
    await role("region", "상세 문서").waitFor()
    await button("즐겨찾기").click()
    assert.equal(await button("즐겨찾기").getAttribute("aria-pressed"), "true")
    await page
      .locator(".showcase-doc-stage")
      .getByRole("button", { name: "북마크" })
      .click()
    await code.filter({ hasText: "useState(false)" }).waitFor()
    await button("링크 복사").click()
    await page.locator(".showcase-reset .lucide-check").waitFor()
    const share = new URL(await read())
    assert.equal(share.pathname, "/components/bookmark-button")
    assert.ok(share.searchParams.get("settings"))
    assert.equal(share.searchParams.has("q"), false)
    await button("목록으로").click()
    await link.and(page.locator(":focus")).waitFor()
    assert.equal(await field.inputValue(), "북마크")
    await page.goto(share.href)
    await code.filter({ hasText: "useState(false)" }).waitFor()
    await button("예제 초기화").click()
    await code.filter({ hasText: "useState(true)" }).waitFor()
    await role("radio", "yarn").press("Space")
    await page.goto(base + "/copy-button")
    await ready()
    await page
      .locator("code.showcase-doc-snippet")
      .filter({ hasText: "yarn dlx" })
      .waitFor()
    const tab = role("tab", "use-copy-to-clipboard.ts")
    await tab.click()
    await code.locator(".source-line > span").first().waitFor()
    const raw = await code.textContent()
    assert.match(raw, /useCopyToClipboard/)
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
    await page.locator(".showcase-reset .lucide-check").waitFor()
    assert.equal(await read(), base + "/copy-button")
    await button("목록으로").click()
    await button("보관함").click()
    const library = role("dialog", "보관함")
    await library.waitFor()
    await library.getByRole("link", { name: /CopyButton/ }).waitFor()
    await button("기록 지우기").click()
    assert.equal(await library.getByRole("link").count(), 1)
    await library.getByRole("link", { name: /BookmarkButton/ }).click()
    await page.locator("#component-heading").waitFor()
    assert.equal(await button("즐겨찾기").getAttribute("aria-pressed"), "true")
    await button("즐겨찾기").click()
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
      "search, MDX, settings, back, bookmarks, recent, manager, code files, clipboard, keys"
    )
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
