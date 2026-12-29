import assert from "node:assert/strict"
import { existsSync, mkdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium, devices } from "playwright-core"

const baseUrl = process.env.FILM_BASE_URL ?? "http://localhost:3000/"
const edge = resolve(
  process.env["ProgramFiles(x86)"] ?? "C:/Program Files (x86)",
  "Microsoft/Edge/Application/msedge.exe"
)
const executablePath =
  process.env.BROWSER_PATH || (existsSync(edge) ? edge : undefined)
const edition = "v5"
const renders = fileURLToPath(
  new URL(`../renders/${edition}/`, import.meta.url)
)
mkdirSync(renders, { recursive: true })
const browser = await chromium.launch({ executablePath })

async function open(options) {
  const page = await browser.newPage(options)
  page.setDefaultTimeout(30_000)
  const response = await page.goto(baseUrl, { timeout: 120_000 })
  assert.ok(response?.ok(), `Homepage HTTP ${response?.status()}`)
  const section = page.locator("#brand-film")
  const video = section.locator("video")
  await section.waitFor()
  await page.waitForLoadState("networkidle")
  assert.equal(
    await video.count(),
    0,
    "Video mounted before entering the viewport"
  )
  const rect = await section.boundingBox()
  await section.scrollIntoViewIfNeeded()
  return { page, section, video, rect }
}

async function expectPlayback({ page, video, section, rect }, filename) {
  await page.waitForFunction(() => {
    const video = document.querySelector("#brand-film video")
    return video && !video.paused && video.currentTime > 0.1
  })
  const box = await section.boundingBox()
  assert.ok(
    Math.abs(box.height - rect.height) < 1,
    "Video caused a layout shift"
  )
  const media = await video.evaluate((video) => ({
    src: video.currentSrc,
    duration: video.duration,
    muted: video.muted,
    inline: video.playsInline,
    controls: video.controls,
    loop: video.loop,
    width: video.videoWidth,
    height: video.videoHeight,
  }))
  assert.ok(media.src.endsWith(`/brand-film/${edition}/${filename}`), media.src)
  const player = await video.boundingBox()
  assert.ok(
    Math.abs(player.height - (player.width * media.height) / media.width) < 0.1,
    `Video frame does not match the source aspect ratio: ${player.width}×${player.height}`
  )
  assert.ok(Math.abs(media.duration - 50) < 0.1, `Duration: ${media.duration}s`)
  assert.ok(media.muted && media.inline && media.loop && !media.controls)
  const toggle = () => (filename === "mobile.mp4" ? video.tap() : video.click())
  await toggle()
  assert.ok(await video.evaluate((el) => el.paused), "Expected pause")
  const pausedAt = await video.evaluate((el) => el.currentTime)
  await toggle()
  await page.waitForFunction((time) => {
    const el = document.querySelector("#brand-film video")
    return el && !el.paused && el.currentTime > time
  }, pausedAt)
  await video.evaluate((el) => {
    el.currentTime = el.duration - 0.35
  })
  await page.waitForFunction(() => {
    const el = document.querySelector("#brand-film video")
    return (
      el &&
      !el.seeking &&
      !el.paused &&
      el.currentTime > 0.05 &&
      el.currentTime < 2
    )
  })
  return media
}

async function expectControls({ page, section, video }, touch = false) {
  const controls = section.getByRole("group", { name: "영상 제어" })
  const press = (target) => (touch ? target.tap() : target.click())
  const button = (name) => controls.getByRole("button", { name, exact: true })
  assert.equal(await controls.locator("button, a").count(), 3)
  assert.equal(await section.locator("video[controls], details").count(), 0)

  await press(button("일시정지"))
  await button("재생").waitFor()
  assert.ok(await video.evaluate((el) => el.paused))

  await press(button("전체 화면 보기"))
  await button("전체 화면 종료").waitFor()
  assert.ok(
    await controls.evaluate((el) => document.fullscreenElement?.contains(el))
  )
  await press(button("전체 화면 종료"))
  await button("전체 화면 보기").waitFor()
  assert.equal(await page.evaluate(() => document.fullscreenElement), null)

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    press(controls.getByRole("link", { name: "영상 다운로드" })),
  ])
  assert.equal(download.suggestedFilename(), "smlee-brand-film.mp4")
  assert.ok(
    readFileSync(await download.path()).equals(
      readFileSync(
        new URL(
          `../../../public/brand-film/${edition}/film.mp4`,
          import.meta.url
        )
      )
    )
  )
  assert.ok(await video.evaluate((el) => el.paused))
  await press(button("재생"))
  await button("일시정지").waitFor()
  assert.ok(await video.evaluate((el) => !el.paused && el.muted && el.loop))

  if (!touch) {
    const waitForOpacity = (opacity) =>
      page.waitForFunction(
        (value) => {
          const bar = document.querySelector('#brand-film [role="group"]')
          return bar && getComputedStyle(bar).opacity === value
        },
        opacity,
        { timeout: 5000 }
      )
    await waitForOpacity("0")
    await page.keyboard.press("Tab")
    await waitForOpacity("1")
    assert.ok(
      await controls.evaluate((el) => el.contains(document.activeElement))
    )
  }
}

async function expectOffscreenPause({ page, section, video }) {
  const scrollAway = () =>
    page.evaluate(() =>
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      })
    )
  const paused = () => video.evaluate((el) => el.paused)
  const time = () => video.evaluate((el) => el.currentTime)
  await scrollAway()
  await page.waitForFunction(
    () => document.querySelector("#brand-film video")?.paused,
    null,
    { timeout: 3000 }
  )
  const stoppedAt = await time()
  await section.scrollIntoViewIfNeeded()
  await page.waitForFunction(
    (t) => {
      const el = document.querySelector("#brand-film video")
      return el && !el.paused && el.currentTime > t
    },
    stoppedAt,
    { timeout: 3000 }
  )

  // A user pause must survive a trip outside the viewport.
  await video.click()
  assert.ok(await paused())
  const manualTime = await time()
  await scrollAway()
  await page.waitForFunction(
    () =>
      document.querySelector("#brand-film").getBoundingClientRect().bottom < 0
  )
  await section.scrollIntoViewIfNeeded()
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      )
  )
  assert.ok(await paused())
  assert.equal(await time(), manualTime)
}

async function screenshot(page, name) {
  if (process.env.FILM_SCREENSHOTS === "1") {
    await page
      .locator("#brand-film")
      .screenshot({ path: resolve(renders, name) })
  }
}

try {
  const desktop = await open({ viewport: { width: 1280, height: 900 } })
  const desktopMedia = await expectPlayback(desktop, "film.webm")
  await expectControls(desktop)
  await screenshot(desktop.page, "browser-desktop.png")
  await expectOffscreenPause(desktop)
  console.log(
    "Desktop: muted loop, playback, fullscreen and download",
    desktopMedia
  )
  await desktop.page.close()

  const mobile = await open(devices["Pixel 7"])
  const mobileMedia = await expectPlayback(mobile, "mobile.mp4")
  await expectControls(mobile, true)
  assert.ok(mobileMedia.width < desktopMedia.width)
  assert.ok(
    await mobile.page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  )
  if (process.env.FILM_SCREENSHOTS === "1") {
    await mobile.page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('#brand-film [role="group"]'))
          .opacity === "0"
    )
    for (const [name, time] of [
      ["mobile", 24.2],
      ["agent", 38.84],
      ["end", 47.54],
    ]) {
      await mobile.video.evaluate((v, t) => {
        v.currentTime = t
      }, time)
      await mobile.page.waitForFunction(
        () => !document.querySelector("#brand-film video").seeking
      )
      await screenshot(mobile.page, "browser-" + name + ".png")
    }
  }
  await expectOffscreenPause(mobile)
  console.log(
    "Mobile: inline loop, playback, fullscreen and download",
    mobileMedia
  )
  await mobile.page.close()

  const reduced = await open({ reducedMotion: "reduce" })
  await reduced.page.waitForFunction(() => {
    const poster = document.querySelector("#brand-film img")
    return poster && poster.complete && poster.naturalWidth > 0
  })
  assert.equal(await reduced.video.count(), 0)
  assert.equal(await reduced.section.locator("button, a").count(), 0)
  await screenshot(reduced.page, "browser-reduced-motion.png")
  console.log("Reduced motion: poster only")
  await reduced.page.close()

  const restricted = await browser.newPage(devices["Pixel 7"])
  await restricted.addInitScript(() =>
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
    })
  )
  await restricted.goto(baseUrl)
  const frame = restricted.locator("#brand-film")
  await frame.scrollIntoViewIfNeeded()
  await frame.locator("img").evaluate((el) => el.decode())
  assert.equal(await frame.locator("video").count(), 0)
  await restricted.close()
  console.log("Data saver: poster only")

  const slow = await browser.newPage(devices["Pixel 7"])
  await slow.route(`**/brand-film/${edition}/*.{mp4,webm}`, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900))
    await route.abort()
  })
  await slow.goto(baseUrl)
  const panel = slow.locator("#brand-film")
  const before = await panel.boundingBox()
  await panel.scrollIntoViewIfNeeded()
  await slow.waitForFunction(
    () =>
      document.querySelector("#brand-film video")?.networkState ===
      HTMLMediaElement.NETWORK_NO_SOURCE
  )
  const after = await panel.boundingBox()
  assert.ok(Math.abs(before.height - after.height) < 1)
  await panel.locator("video").evaluate(async (v) => {
    const poster = new Image()
    poster.src = v.poster
    await poster.decode()
  })
  assert.ok((await slow.locator("main").innerText()).includes("이승민"))
  await slow.close()
  console.log("Failed media: poster available, stable layout and readable page")
} finally {
  await browser.close()
}
