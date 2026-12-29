import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"
import { homedir } from "node:os"
import { join } from "node:path"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const out =
  join(
    process.env.SML_REVIEW_DIR ?? join(homedir(), ".sml-review"),
    "local-motion"
  ) + "/"
await mkdir(out, { recursive: true })
try {
  for (const width of [1440, 360]) {
    const reduced = width === 360
    const page = await browser.newPage({
      viewport: { width, height: 940 },
      colorScheme: reduced ? "dark" : "light",
      reducedMotion: reduced ? "reduce" : "no-preference",
      hasTouch: reduced,
      isMobile: reduced,
    })
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    await page.addInitScript(
      (mode) => (localStorage.theme = mode),
      reduced ? "dark" : "light"
    )
    await page.goto(
      (process.env.SITE_URL ?? "http://127.0.0.1:3174") +
        "/components?component=scenario-motion",
      { waitUntil: "domcontentloaded", timeout: 60000 }
    )
    const lab = (id) => page.locator('[data-lab="' + id + '"]')
    await lab("BottomTab").waitFor({ timeout: 20000 })
    assert.equal(await page.locator("[data-lab]").count(), 16)
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth
      ),
      0
    )
    const nav = lab("BottomTab")
    const first = nav.getByRole("button", { name: "홈", exact: true })
    const last = nav.getByRole("button", { name: "설정", exact: true })
    const pill = nav.locator('[data-slot="lab-bottom-selection"]')
    const start = await pill.boundingBox()
    const end = await last.boundingBox()
    await last.press("Space")
    assert.equal(await last.getAttribute("aria-current"), "page")
    if (!reduced) {
      // Measure the visible position regardless of whether the rail uses left or transform.
      await pill.evaluate(
        (el, [from, to]) =>
          new Promise((resolve, reject) => {
            const deadline = performance.now() + 1500
            const frame = () => {
              const x = el.getBoundingClientRect().left
              if (x > from + 1 && x < to - 1) resolve()
              else if (performance.now() > deadline)
                reject(new Error("No intermediate tab position"))
              else requestAnimationFrame(frame)
            }
            frame()
          }),
        [start.x, end.x]
      )
      await nav.screenshot({ path: out + "/bottom-mid.png" })
    }
    await first.press("Space")
    assert.equal(await first.getAttribute("aria-current"), "page")
    const typing = lab("TextTyping")
    await typing
      .getByRole("button", { name: "타이핑 다시 재생" })
      .press("Enter")
    const visual = typing.locator("[data-slot=lab-typing] [aria-hidden]")
    if (!reduced)
      await page.waitForFunction(() =>
        document
          .querySelector("[data-slot=lab-typing] [aria-hidden]")
          .textContent.startsWith("작")
      )
    await visual.getByText("의미는 선명하게.", { exact: false }).waitFor()
    const stagger = lab("TextStagger")
    await stagger.getByRole("button").press("Enter")
    const glyph = stagger.locator("[data-slot=lab-glyph]").nth(1)
    assert.equal(
      await glyph.evaluate((n) =>
        Number.parseFloat(getComputedStyle(n).animationDuration).toFixed(2)
      ),
      reduced ? "0.00" : "0.50"
    )
    assert.equal(
      await lab("StreamingText")
        .locator("[data-slot=lab-stream-word]")
        .nth(2)
        .evaluate((n) => getComputedStyle(n).animationDelay),
      reduced ? "0s" : "0.12s"
    )
    for (const id of ["BannerSlide", "CardSlide"]) {
      const demo = lab(id)
      const dest = demo.getByRole("button", { name: "다음 장", exact: true })
      await dest.press("Space")
      const current = demo
        .getByRole("group", { name: "슬라이드 위치" })
        .getByRole("button", { name: "바람이 머무는 곳" })
      assert.equal(await current.getAttribute("aria-current"), "true")
      const rail = demo.locator("[data-slot=carousel-track]")
      assert.equal(
        await rail.evaluate((n) =>
          Number.parseFloat(getComputedStyle(n).transitionDuration).toFixed(2)
        ),
        reduced ? "0.00" : "0.60"
      )
      assert.equal(await rail.locator("[inert]").count(), 2)
      if (!reduced) {
        await page.waitForTimeout(170)
        await demo.screenshot({ path: out + "/" + id + "-mid.png" })
      }
      await page.waitForTimeout(reduced ? 0 : 650)
      await demo.screenshot({ path: out + "/" + id + "-" + width + ".png" })
    }
    const scene = lab("ScrollProgress")
    const scroll = scene.getByRole("region", {
      name: "읽기 진행률",
      exact: true,
    })
    await scroll.focus()
    await page.keyboard.press("End")
    const progress = scroll.locator("[data-slot=lab-scroll-progress]")
    await page.waitForFunction(
      () =>
        Number(
          document
            .querySelector("[data-slot=lab-scroll-progress]")
            .style.getPropertyValue("--lab-progress")
        ) > 0.98
    )
    assert.equal(await progress.count(), 1)
    await lab("ScrollReveal")
      .getByRole("region", { name: "목록 행 등장", exact: true })
      .evaluate((node) => (node.scrollTop = node.scrollHeight))
    await lab("ScrollReveal").locator("[data-revealed]").last().waitFor()
    const marquee = lab("MarqueeCross")
    const track = marquee.locator("[data-slot=lab-marquee-track]").first()
    await marquee.getByRole("button", { name: "멈춤" }).press("Space")
    assert.equal(
      await track.evaluate((n) => getComputedStyle(n).animationPlayState),
      reduced ? "running" : "paused"
    )
    assert.equal(
      await track.evaluate((n) => getComputedStyle(n).animationName),
      reduced ? "none" : "lab-marquee"
    )
    const flip = lab("CardFlip")
    await flip.getByRole("button", { name: "카드 뒤집기" }).press("Space")
    assert.equal(
      await flip.getByRole("button").getAttribute("aria-pressed"),
      "true"
    )
    const card = flip.locator("[data-slot=lab-flip-card]")
    if (!reduced) {
      // While the card is turning neither face can be read or tabbed into.
      const turning = await card.evaluate((node) => ({
        moving: node.hasAttribute("data-turning"),
        hidden: node.querySelectorAll(
          "[data-slot=lab-flip-face][aria-hidden=true][inert]"
        ).length,
      }))
      assert.deepEqual(turning, { moving: true, hidden: 2 })
      await flip.screenshot({ path: out + "/flip-mid.png" })
    }
    await flip
      .locator("[data-slot=lab-flip-card][data-flipped]:not([data-turning])")
      .waitFor()
    assert.equal(
      await flip.locator("[data-slot=lab-flip-face][inert]").count(),
      1
    )
    assert.equal(
      await flip.locator("[data-face=back]").getAttribute("inert"),
      null
    )
    assert.equal(
      await flip.locator("[data-face=back]").getAttribute("aria-hidden"),
      null
    )
    const tilt = lab("Tilt3D")
    const stage = tilt.locator("[data-slot=lab-tilt-stage]")
    if (!reduced) {
      await stage.hover({ position: { x: 12, y: 10 } })
      assert.notEqual(
        await tilt
          .locator("[data-slot=lab-tilt-card]")
          .evaluate((n) => n.style.getPropertyValue("--lab-tilt-x")),
        ""
      )
      await tilt.screenshot({ path: out + "/tilt-active.png" })
      await page.mouse.move(1, 1)
      assert.equal(
        await tilt
          .locator("[data-slot=lab-tilt-card]")
          .evaluate((n) => n.style.getPropertyValue("--lab-tilt-x")),
        ""
      )
    }
    const glow = lab("EdgeGlow")
    await glow.getByRole("button").press("Enter")
    const ring = glow.locator("[data-slot=lab-glow-ring]")
    assert.equal(
      await ring.evaluate((n) => getComputedStyle(n).animationName),
      reduced ? "none" : "lab-edge-turn, lab-edge-opacity"
    )
    await page.waitForTimeout(250)
    await glow.screenshot({ path: out + "/glow-" + width + ".png" })
    if (!reduced)
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector("[data-slot=lab-glow-ring]"))
            .opacity === "0",
        {},
        { timeout: 8000 }
      )
    assert.deepEqual(errors, [])
    await page.close()
    console.log(
      "PASS",
      width,
      reduced ? "다크·모션 감소" : "라이트",
      "16 examples"
    )
  }
} finally {
  await browser.close()
}
