import assert from "node:assert/strict"
import fs from "node:fs"
import { createRequire } from "node:module"
import sharp from "sharp"

const { chromium } = createRequire(
  new URL("../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const root = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const dir = ".omx/hero/local"
const catalog = JSON.parse(fs.readFileSync("src/features/system/catalog.json"))
const hiddenDetails = 2 // NumberField and NumberStepper remain addressable
const total = 148 - hiddenDetails + 12 + 9
fs.mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
try {
  for (const theme of ["light", "dark", "desktop-dark", "mobile-light"]) {
    if (process.argv.length > 2 && !process.argv.includes(theme)) continue
    const mobile = theme === "dark" || theme === "mobile-light"
    const scheme = theme.endsWith("dark") ? "dark" : "light"
    const page = await browser.newPage({
      viewport: { width: mobile ? 360 : 1440, height: 1050 },
      isMobile: mobile,
      hasTouch: mobile,
      colorScheme: scheme,
      reducedMotion: mobile ? "reduce" : "no-preference",
    })
    const errors = new Set()
    page.on("pageerror", (e) => errors.add(e.message.slice(0, 220)))
    page.on("console", (msg) => {
      if (msg.type() === "error")
        errors.add(`${msg.location().url}: ${msg.text().slice(-1600)}`)
    })
    await page.addInitScript((t) => (localStorage.theme = t), scheme)
    await page.goto(root + "/components", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    })
    await page.waitForSelector('[data-ui-demo="button"] button', {
      timeout: 60000,
    })
    const spacing = await page.evaluate(() => {
      const bar = document.querySelector("[data-ui-theme]").firstElementChild
      const title = document.querySelector(".showcase-frame")
      return (
        title.getBoundingClientRect().top - bar.getBoundingClientRect().bottom
      )
    })
    assert.ok(
      spacing >= 16,
      "filter bar overlaps the first heading: " + spacing
    )
    const cards = page.locator("[data-ui-demo]")
    const all = page.locator("[data-demo]")
    assert.equal(await all.count(), total)
    assert.equal(await page.locator("[data-component-group]").count(), 19)
    assert.equal(await page.locator('a[href*="heroui."]').count(), 0)
    assert.equal(
      await page.getByText(/^(Free|Pro|인터랙션|디자인 시스템)$/).count(),
      0
    )
    assert.equal(await cards.count(), catalog.length - hiddenDetails)
    const slugs = await all.evaluateAll((nodes) =>
      nodes.map((n) => n.dataset.demo)
    )
    assert.equal(new Set(slugs).size, total)
    assert.deepEqual(slugs.slice(0, 6), [
      "button",
      "switch",
      "tabs",
      "number-roll",
      "input",
      "toast",
    ])
    const propagation = await page.evaluate(() => {
      const root = document.querySelector("[data-ui-theme]")
      const frames = [...document.querySelectorAll(".showcase-frame")]
      const before = frames.map((el) => getComputedStyle(el).backgroundColor)
      root.style.setProperty("--show-paper", "#123456")
      root.style.setProperty("--show-stage", "#123456")
      const changed = frames.filter(
        (el) => getComputedStyle(el).backgroundColor === "rgb(18, 52, 86)"
      ).length
      root.style.removeProperty("--show-paper")
      root.style.removeProperty("--show-stage")
      return [
        changed,
        frames.every(
          (el, i) => getComputedStyle(el).backgroundColor === before[i]
        ),
      ]
    })
    assert.deepEqual(propagation, [total, true])
    const results = []
    for (const entry of await page
      .locator("[data-demo]:not(:has([data-ui-demo]))")
      .all()) {
      await entry.evaluate((node) =>
        node.scrollIntoView({ block: "center", behavior: "instant" })
      )
      const slug = await entry.getAttribute("data-demo")
      await entry.locator('a[href="/components/' + slug + '"]').waitFor()
      assert.ok(
        await entry.evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
        slug + " overflow"
      )
      const settings = entry.getByRole("group", { name: /설정$/ })
      await settings.waitFor()
      if (!mobile) {
        // Lazy previews above this row may resize while the controls mount.
        await settings.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" })
        )
        await entry.hover()
      }
      console.log(theme, "settings", slug)
      await page.waitForFunction((s) => {
        const g = document.querySelector('[data-demo="' + s + '"] [role=group]')
        return g && Number(getComputedStyle(g).opacity) > 0
      }, slug)
    }
    for (const [i, slug] of slugs.entries()) {
      const el = all.nth(i)
      await el.evaluate((node) =>
        node.scrollIntoView({ block: "center", behavior: "instant" })
      )
      await page
        .waitForFunction(
          (s) => {
            const node = document.querySelector(
              '[data-demo="' + s + '"] .showcase-frame'
            )
            return (
              node &&
              Array.from(node.children).some(
                (child) =>
                  child.dataset.slot !== "demo-controls" &&
                  child.getBoundingClientRect().height > 0
              ) &&
              !node.querySelector("[data-preview-loading]") &&
              !node.innerText.trim().startsWith("불러오는 중…")
            )
          },
          slug,
          { timeout: 20000 }
        )
        .catch((error) => {
          console.error(slug)
          throw error
        })
      const info = await el.evaluate((n) => ({
        slug: n.dataset.demo,
        width: n.clientWidth,
        height: n.clientHeight,
        overflow: Math.max(
          n.scrollWidth - n.clientWidth,
          n.firstElementChild.scrollWidth - n.firstElementChild.clientWidth
        ),
        text: n.innerText.trim().slice(0, 24),
      }))
      await el.locator(".showcase-caption").waitFor()
      const image = await el.screenshot({
        timeout: 12000,
        type: "jpeg",
        quality: 86,
      })
      await fs.promises.writeFile(
        dir + "/" + slug + "-" + theme + ".jpg",
        image
      )
      results.push({ slug, ...info })
      if (i % 20 === 0 || info.overflow > 1)
        console.log(theme, i, slug, info.overflow)
    }
    for (let group = 0; group < slugs.length; group += 32) {
      const sheet = await Promise.all(
        slugs.slice(group, group + 32).map(async (s, i) => ({
          input: await sharp(dir + "/" + s + "-" + theme + ".jpg")
            .resize(268, 172, {
              fit: "contain",
              background: scheme === "dark" ? "#101012" : "#fff",
            })
            .png()
            .toBuffer(),
          left: (i % 4) * 270,
          top: Math.floor(i / 4) * 174,
        }))
      )
      await sharp({
        create: {
          width: 1080,
          height: Math.ceil(sheet.length / 4) * 174,
          channels: 3,
          background: scheme === "dark" ? "black" : "white",
        },
      })
        .composite(sheet)
        .jpeg({ quality: 88 })
        .toFile(dir + "/sheet-" + theme + "-" + group + ".jpg")
    }
    console.log(
      theme,
      "page overflow",
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth
      ),
      "errors",
      [...errors]
    )
    fs.writeFileSync(
      dir + "/" + theme + ".json",
      JSON.stringify({ results, errors: [...errors] }, null, 2)
    )
    assert.equal(errors.size, 0)
    assert.equal(results.filter((x) => x.overflow > 1).length, 0)
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth
      ),
      0
    )
    await page.close()
  }
} finally {
  await browser.close()
}
