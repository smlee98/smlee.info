import assert from "node:assert/strict"
import { createRequire } from "node:module"

import { expectToast } from "../shared/expect-toast.mjs"

const require = createRequire(import.meta.url)
const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const errors = []
async function check(page, label) {
  await page.locator("[data-gallery-ready=true]").waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1
    ),
    label
  )
  if (!(await page.evaluate(() => Boolean(window.axe)))) {
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
  }
  const issues = await page.evaluate(async () => {
    const { violations } = await window.axe.run(
      document.querySelector("[data-gallery-ready=true]"),
      {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
      }
    )
    return violations.map((v) => [
      v.id,
      v.nodes.length,
      v.nodes[0].html,
      v.nodes[0].failureSummary,
    ])
  })
  assert.deepEqual(issues, [], label)
}

try {
  for (const width of [1360, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme: width === 320 ? "dark" : "light",
      reducedMotion: width === 320 ? "reduce" : "no-preference",
      permissions: ["clipboard-read", "clipboard-write"],
      hasTouch: width === 320,
    })
    page.setDefaultTimeout(20000)
    page.on("pageerror", (e) => errors.push(e.message))
    const visit = async (path) => {
      assert.equal(
        (
          await page.goto(base + path, {
            waitUntil: "domcontentloaded",
            timeout: 60000,
          })
        ).status(),
        200
      )
      await page.locator("[data-gallery-ready=true]").waitFor()
    }
    const action = (name) => page.getByRole("button", { name, exact: true })
    const read = () => page.evaluate(() => navigator.clipboard.readText())
    const code = page.locator("pre[data-example] code")
    for (const path of ["", "/blocks"]) {
      await visit(path)
      await page.locator(".showcase-frame button").first().waitFor()
      const inventory = page.locator("[data-demo], [data-showcase-item]")
      assert.equal(await inventory.count(), path ? 62 : 167)
      const deferred = await inventory
        .filter({ has: page.locator("[data-preview-loading]") })
        .count()
      assert.ok(deferred > (await inventory.count()) / 2)
      await page
        .locator('.category-rail [role="tablist"][tabindex="0"]')
        .waitFor()
      await check(page, path || "components")
      console.log(width, path || "components", "deferred", deferred)
    }
    await visit("/view/button?group=buttons")
    await code.waitFor()
    await check(page, "button")
    await action("링크 복사").click()
    await expectToast(
      page.locator(".showcase-reset"),
      "링크를 복사했어요.",
      "복사했어요"
    )
    await page.locator(".showcase-reset .lucide-check").waitFor()
    assert.equal(await read(), base + "/view/button")
    const managers = page.getByRole("group", { name: "패키지 매니저" })
    for (const [name, runner] of Object.entries({
      npm: "npx",
      yarn: "yarn dlx",
      pnpm: "pnpm dlx",
      bun: "bunx",
    })) {
      const radio = managers.getByRole("radio", { name, exact: true })
      if (name === "npm") await radio.focus()
      else await page.keyboard.press("ArrowRight")
      assert.ok(await radio.isChecked(), name)
      const cmd = await page.locator("code.showcase-doc-snippet").textContent()
      assert.ok(
        cmd.startsWith(runner + " shadcn@latest add ") &&
          cmd.endsWith("/r/demo-button.json"),
        cmd
      )
      await action("설치 명령 복사").click()
      await expectToast(
        page.locator(".showcase-doc-panel-header"),
        "설치 명령을 복사했어요.",
        "복사했어요"
      )
      await page
        .locator(".showcase-doc-panel-header .lucide-check")
        .first()
        .waitFor()
      assert.equal(await read(), cmd)
      await radio.focus()
    }
    const related = page.getByRole("navigation", {
      name: "이 컴포넌트를 사용한 블록",
    })
    const links = related.getByRole("link")
    assert.equal(await links.count(), 4)
    await related.getByRole("button").press("Enter")
    assert.ok((await links.count()) > 4)
    await related.getByRole("button").press("Space")
    assert.equal(await links.count(), 4)
    assert.ok(
      await related
        .getByRole("button")
        .evaluate((el) => document.activeElement === el)
    )
    const path = await links.first().getAttribute("href")
    assert.ok(path.startsWith("/components/blocks/"))
    await links.first().click()
    await page.waitForURL((url) => url.pathname === path)
    const used = page.getByRole("navigation", { name: "사용한 컴포넌트" })
    await used.getByRole("link", { name: "Button", exact: true }).click()
    await page.waitForURL(base + "/view/button")
    const pager = page.getByRole("navigation", { name: "목록 순서로 이동" })
    await pager.locator('a[rel="next"]').click()
    await page.waitForURL(base + "/view/switch")
    await pager.locator('a[rel="prev"]').click()
    await page.waitForURL(base + "/view/button")
    await visit("/blocks/analytics")
    await page.getByRole("combobox", { name: "분석 기간" }).waitFor()
    await code.waitFor()
    await check(page, "analytics")
    await pager.locator('a[rel="next"]').click()
    await page.waitForURL(base + "/blocks/goal")
    await visit("/view/tabs")
    await page
      .getByRole("tablist", { name: "프로젝트 메뉴" })
      .getByRole("tab", { name: "최근 본 프로젝트" })
      .click()
    await code.filter({ hasText: 'selected = "activity"' }).waitFor()
    await action("코드 복사").click()
    await expectToast(
      page.locator(".code-panel"),
      "코드를 복사했어요.",
      "복사했어요"
    )
    await page
      .locator(".showcase-doc-panel-header .lucide-check")
      .first()
      .waitFor()
    assert.match(await read(), /selected = "activity"/)
    console.log(
      "PASS",
      width,
      "WCAG samples, share, CLI, live code, block links and neighbors"
    )
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
