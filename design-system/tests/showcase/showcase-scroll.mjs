import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { once } from "node:events"
import fs from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"

const require = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)
const { chromium } = require("playwright-core")
const ffmpeg =
  process.env.FFMPEG_PATH ?? require("@ffmpeg-installer/ffmpeg").path
const output = ".omx/showcase"
await fs.mkdir(output, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    colorScheme: "light",
  })
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  const root = process.env.SITE_URL ?? "http://127.0.0.1:3174"
  await page.goto(root + "/components", {
    waitUntil: "domcontentloaded",
    timeout: 90_000,
  })
  await page
    .locator('[data-ui-demo="button"] button')
    .first()
    .waitFor({ timeout: 60_000 })
  await page.evaluate(() => document.fonts.ready)
  const cards = page.locator(".showcase-collection [data-demo]")
  const n = await cards.count()
  assert.equal(n, 148 - 2 + 12 + 9)
  for (let row = 0; row < n; row += 3) {
    const card = cards.nth(row)
    await card.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
    await page.waitForTimeout(120)
  }
  const last = cards.last()
  await last.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" })
  )
  const pending = page.locator(".showcase-collection [data-preview-loading]")
  const pendingCards = await pending.evaluateAll((nodes) =>
    nodes
      .map((el) => el.closest("[data-demo]")?.getAttribute("data-demo"))
      .filter(Boolean)
  )
  for (const slug of pendingCards) {
    // Visit any skipped row or unusually tall wide card.
    await page.evaluate(
      (name) =>
        document
          .querySelector('[data-demo="' + name + '"]')
          ?.scrollIntoView({ block: "center", behavior: "instant" }),
      slug
    )
    await page.waitForTimeout(80)
  }
  await page.waitForFunction(
    () =>
      !document.querySelector(".showcase-collection [data-preview-loading]"),
    undefined,
    { timeout: 90_000 }
  )
  await last.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" })
  )

  await page.waitForFunction(
    () =>
      !Array.from(
        document.querySelectorAll(
          ".showcase-collection [data-ui-demo] > [role=status]"
        )
      ).some((el) => el.textContent?.trim() === "불러오는 중…"),
    undefined,
    { timeout: 90_000 }
  )
  const lastCenter = await page.evaluate(() => scrollY)
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight - innerHeight
  )
  const lastSlug = await last.getAttribute("data-demo")
  const processVideo = spawn(
    ffmpeg,
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-framerate",
      "18",
      "-f",
      "image2pipe",
      "-vcodec",
      "mjpeg",
      "-i",
      "-",
      "-vf",
      "format=yuv420p",
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "19",
      "-movflags",
      "+faststart",
      path.join(output, "review.mp4"),
    ],
    { stdio: ["pipe", "inherit", "inherit"] }
  )
  const exited = once(processVideo, "exit")
  const write = async (jpeg) => {
    if (!processVideo.stdin.write(jpeg)) await once(processVideo.stdin, "drain")
  }
  try {
    let frame = 0
    const end = Math.ceil(height / 36)
    for (let step = 0; step <= end + 250; step++) {
      const y = step * 36
      const atBottom = await page.evaluate(async (offset) => {
        window.scrollTo({ top: offset, behavior: "instant" })
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        )
        return (
          scrollY + innerHeight >= document.documentElement.scrollHeight - 2
        )
      }, y)
      const jpeg = await page.screenshot({
        type: "jpeg",
        quality: 88,
        timeout: 20_000,
      })
      const marker =
        step === 0
          ? "start"
          : step === Math.floor(end / 2)
            ? "middle"
            : atBottom
              ? "end"
              : step === Math.round(lastCenter / 36)
                ? "tail"
                : ""
      if (marker) {
        await fs.writeFile(path.join(output, "review-" + marker + ".jpg"), jpeg)
        for (let hold = 0; hold < 17; hold++) await write(jpeg)
      }
      await write(jpeg)
      frame++
      if (atBottom) break
    }
    const bottom = await page.evaluate(
      () =>
        window.scrollY + innerHeight >=
        document.documentElement.scrollHeight - 2
    )
    assert.ok(bottom, "The recording did not reach the footer.")
    console.log({ cards: n, lastSlug, height, scrollFrames: frame })
  } finally {
    processVideo.stdin.end()
    const [code] = await exited
    assert.equal(code, 0, "ffmpeg failed")
  }
  assert.deepEqual(errors, [])
  console.log("PASS full gallery scroll; video and full-size stills in", output)
} finally {
  await browser.close()
}
