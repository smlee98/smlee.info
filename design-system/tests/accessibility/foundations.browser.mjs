import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const base = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const output = ".omx/foundations"
await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const errors = []

try {
  for (const width of [1360, 320, 768, 390]) {
    const dark = width === 320 || width === 768
    const page = await browser.newPage({
      viewport: { width, height: 920 },
      colorScheme: dark ? "dark" : "light",
      reducedMotion: dark ? "reduce" : "no-preference",
      permissions: ["clipboard-read", "clipboard-write"],
      hasTouch: width < 600,
    })
    page.setDefaultTimeout(12000)
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto(base + "/foundations", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    })
    const guide = page.locator("[data-foundations-ready=true]")
    await guide.waitFor()
    await page.evaluate(() => document.fonts.ready)
    const action = (name) => guide.getByRole("button", { name, exact: true })
    const topic = (name) => guide.getByRole("tab", { name, exact: true })
    const panel = guide.getByRole("tabpanel")
    const capture = async (id) => {
      await page.screenshot({
        path: output + "/" + id + "-" + width + ".png",
        fullPage: true,
        animations: "disabled",
      })
    }
    const review = async (name) => {
      const issues = await guide.evaluate((root) => {
        return [
          ...root.querySelectorAll(
            "[role=tabpanel], button, [role=tab], code, [data-specimen]"
          ),
        ]
          .filter(
            (el) => el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0
          )
          .map((el) => el.outerHTML.slice(0, 100))
      })
      assert.deepEqual(issues, [], width + " " + name)
      if (width === 320 || width === 1360) {
        const failures = await guide.evaluate(async (root) => {
          const { violations } = await window.axe.run(root, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
            },
          })
          return violations.map((v) => [
            v.id,
            v.nodes[0].html,
            v.nodes[0].failureSummary,
          ])
        })
        assert.deepEqual(failures, [], width + " " + name)
      }
      if (width === 1360 || width === 320 || name === "colors")
        await capture(name)
      console.log(width, name)
    }
    const copy = async (index = 0) => {
      const code = await panel.locator("code").nth(index).textContent()
      await action("복사").nth(index).click()
      await action("복사했어요").waitFor()
      assert.equal(
        await page.evaluate(async () =>
          (await navigator.clipboard.readText()).replaceAll("\r\n", "\n")
        ),
        code
      )
    }
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
    await review("colors")
    await guide.getByRole("radio", { name: "보라" }).check()
    const studio = await guide.evaluate((root) => ({
      accent: getComputedStyle(
        root.querySelector("[data-foundation-theme]")
      ).getPropertyValue("--ui-action"),
      global: getComputedStyle(document.documentElement).getPropertyValue(
        "--ui-action"
      ),
      globalSolid: getComputedStyle(document.documentElement).getPropertyValue(
        "--ui-solid"
      ),
    }))
    assert.deepEqual(studio, { accent: "#7045d9", global: "", globalSolid: "" })
    assert.equal(
      await panel.locator("code").first().textContent(),
      "--studio-accent: #7045d9;"
    )
    await action("컬렉션에 저장").click()
    await action("저장됨").waitFor()
    await action("성공").click()
    assert.equal(
      await panel.locator("code").nth(1).textContent(),
      "var(--success)"
    )
    await copy(1)
    await topic("색상").focus()
    await page.keyboard.press("ArrowRight")
    await action("Monoplex KR").click()
    await action("24").click()
    await action("700").click()
    await action("1.75").click()
    await review("type")
    await copy()
    await topic("여백").click()
    await action("32").click()
    assert.equal(
      await panel
        .locator("[data-specimen] > div")
        .evaluate((e) => getComputedStyle(e).gap),
      "32px"
    )
    await review("spacing")
    await topic("곡률").click()
    await action("메뉴 · 20px").click()
    assert.equal(
      await panel
        .locator("[data-specimen] > div")
        .evaluate((e) => getComputedStyle(e).borderRadius),
      "20px"
    )
    await review("radius")
    await topic("그림자").click()
    await action("메뉴").click()
    assert.match(
      await panel.locator("code").textContent(),
      /--ui-shadow-overlay/
    )
    await review("shadow")
    await topic("모션").click()
    await action("탄력").click()
    await action("250").click()
    await action("움직여 보기").click()
    const track = guide.locator("[data-foundation-track]")
    await page.waitForFunction(() => {
      const node = document.querySelector("[data-foundation-track]")
      return (
        Math.abs(
          new DOMMatrixReadOnly(getComputedStyle(node).transform).m41 -
            node.offsetWidth
        ) < 1
      )
    })
    if (dark)
      assert.equal(
        await track.evaluate((e) => getComputedStyle(e).transitionDuration),
        "0s"
      )
    await action("스프링").click()
    await action("처음으로").click()
    await page.waitForFunction(() => {
      const node = document.querySelector("[data-foundation-track]")
      return (
        Math.abs(new DOMMatrixReadOnly(getComputedStyle(node).transform).m41) <
        1
      )
    })
    await review("motion")
    await topic("아이콘").click()
    await action("알림").click()
    await action("24").click()
    assert.match(await panel.locator("code").textContent(), /<Bell size=\{24\}/)
    await review("icons")
    await topic("테마").click()
    const switches = panel.getByRole("switch")
    await switches.first().click()
    assert.equal(await switches.nth(1).getAttribute("aria-checked"), "false")
    await action("설정 저장").last().click()
    assert.equal(await action("저장했어요").count(), 2)
    const colors = await panel
      .locator("[data-foundation-theme]")
      .evaluateAll((elements) =>
        elements.map((el) => getComputedStyle(el).backgroundColor)
      )
    assert.notEqual(colors[0], colors[1])
    assert.equal(
      colors[dark ? 1 : 0],
      await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    )
    await review("themes")
    const mobile = width < 640
    if (mobile)
      await page
        .locator('[data-slot="site-bottom-nav"]')
        .getByRole("button", { name: "메뉴", exact: true })
        .tap()
    const nav = page.locator(
      mobile ? '[data-slot="popover-content"]' : "header nav"
    )
    await nav.getByRole("link", { name: "디자인 기준" }).waitFor()
    const items = ["컴포넌트", "디자인 기준", "블로그"]
    assert.deepEqual(
      await nav.getByRole("link").allTextContents(),
      mobile ? ["홈", ...items] : items
    )
    assert.equal(
      await nav.locator('[aria-current="page"]').innerText(),
      "디자인 기준"
    )
    await nav.getByRole("link", { name: "컴포넌트" }).click()
    await page.waitForURL(base + "/components")
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
