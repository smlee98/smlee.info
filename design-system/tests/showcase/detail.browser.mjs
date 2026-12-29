import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const out = ".omx/motion-pass/detail"
const cases = [
  ["switch", "group"],
  ["bar-chart", "scene"],
  ["table", "wide"],
  ["scenario-dashboard", "wide"],
  ["bookmark-button", "legacy"],
]
const errors = []
await mkdir(out, { recursive: true })

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
try {
  for (const width of [1440, 360, 320]) {
    const desktop = width === 1440
    const theme = desktop ? "light" : "dark"
    const page = await browser.newPage({
      viewport: { width, height: 920 },
      colorScheme: theme,
      reducedMotion: desktop ? "no-preference" : "reduce",
      permissions: ["clipboard-read", "clipboard-write"],
      hasTouch: !desktop,
      isMobile: !desktop,
    })
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text())
    })
    await page.addInitScript((theme) => (localStorage.theme = theme), theme)
    for (const [slug, shape] of cases) {
      const legacy = shape === "legacy"
      const url = legacy
        ? "/components/" + slug
        : "/components?component=" + slug
      await page.goto(site + url, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      })
      const stage = page.getByRole("region", { name: "미리보기", exact: true })
      await stage.waitFor()
      if (!legacy) {
        await stage
          .locator(
            ".showcase-detail > :not([data-preview-loading]):not([role=status])"
          )
          .first()
          .waitFor({ timeout: 20000 })
      }
      const doc = page.locator(".showcase-doc").last()
      const code = doc.locator("pre[data-example]")
      await code.filter({ hasText: "import" }).waitFor({ timeout: 20000 })
      if (legacy) {
        await stage
          .getByRole("combobox", { name: "저장 상태" })
          .getByText("저장됨", { exact: true })
          .waitFor()
      }
      await page.evaluate(() => document.fonts.ready)
      const geometry = await stage.evaluate((el) => ({
        bodyOverflow: document.documentElement.scrollWidth - innerWidth,
        stageOverflow: el.scrollWidth - el.clientWidth,
        height: el.querySelector(".showcase-detail").getBoundingClientRect()
          .height,
        shape: el.getAttribute("data-shape"),
      }))
      assert.ok(geometry.bodyOverflow <= 1, slug + " page overflow")
      assert.ok(geometry.stageOverflow <= 1, slug + " stage overflow")
      assert.ok(geometry.height >= 247, slug + " stage too small")
      assert.equal(geometry.shape, legacy ? null : shape)
      if (width !== 320) {
        await page.screenshot({
          path: out + "/after-" + slug + "-" + width + ".png",
          caret: "initial",
        })
      }
      if (slug === "switch") {
        const toggle = stage.getByRole("switch").first()
        const initial = await toggle.getAttribute("aria-checked")
        await toggle.press("Space")
        assert.notEqual(await toggle.getAttribute("aria-checked"), initial)
        const shelf = stage.getByRole("group", { name: "예제 설정" })
        await shelf.getByRole("combobox", { name: "스위치 크기" }).click()
        await page.getByRole("option", { name: "크게", exact: true }).click()
        assert.equal(
          await toggle.getAttribute("aria-checked"),
          String(initial !== "true")
        )
        assert.match(await code.textContent(), /size = "lg"/)
        const command = doc.getByRole("button", { name: "설치 명령 복사" })
        await command.click()
        assert.match(
          await page.evaluate(() => navigator.clipboard.readText()),
          /demo-switch\.json/
        )
        await doc.getByText("사용한 Props와 접근성", { exact: true }).click()
        await doc.getByText("최소 사용 예시", { exact: true }).waitFor()
        assert.match(
          await doc.locator("details pre code").first().textContent(),
          /<Switch/
        )
        assert.ok(await doc.locator("dd code").first().isVisible())
        await doc.getByRole("button", { name: "목록으로" }).click()
        const caption = page.locator('[data-demo="switch"] [data-show-code]')
        await caption.waitFor()
        assert.ok(await caption.evaluate((el) => el === document.activeElement))
        assert.equal(
          await page
            .locator('[data-demo="switch"]')
            .getByRole("combobox", { name: "스위치 크기" })
            .textContent(),
          "크게"
        )
      }
      if (legacy) {
        const mark = stage.getByRole("button", { name: "북마크" })
        const initial = await mark.getAttribute("aria-pressed")
        await mark.press("Space")
        assert.notEqual(await mark.getAttribute("aria-pressed"), initial)
        const shelf = doc.getByRole("group", { name: "강조 색상", exact: true })
        const radio = shelf.getByRole("radio").nth(1)
        await radio.press("Space")
        assert.ok(await radio.isChecked())
        await doc.getByRole("button", { name: "코드 복사" }).click()
        assert.match(
          await page.evaluate(() => navigator.clipboard.readText()),
          /BookmarkButton/
        )
        assert.match(await code.textContent(), /#7045d9/)
        await page
          .getByRole("button", { name: "기본 예제와 코드 보기" })
          .click()
        const guide = page.getByRole("region", { name: "상세 문서" })
        await guide.getByRole("tab", { name: "미리보기", exact: true }).click()
        await guide
          .getByRole("tabpanel", { name: "미리보기", exact: true })
          .waitFor()
        await guide.getByRole("tab", { name: "코드", exact: true }).click()
        await guide
          .getByRole("tabpanel", { name: "코드", exact: true })
          .waitFor()
      }
      console.log(width, theme, slug, geometry)
    }
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
