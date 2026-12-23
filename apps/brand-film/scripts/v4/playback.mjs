import assert from "node:assert/strict"
import { once } from "node:events"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { basename, extname } from "node:path"
import { chromium } from "playwright-core"
import sharp from "sharp"

const edition = process.env.FILM_VERSION ?? "v4"
if (edition !== "v4" && edition !== "v5") {
  throw new Error("FILM_VERSION must be v4 or v5")
}
const out = new URL(`../../renders/${edition}/`, import.meta.url)
const desktop = process.argv[2] ?? "film.webm"
const mobile =
  process.argv[3] ?? (desktop === "film.webm" ? "mobile.mp4" : desktop)
const stem = basename(desktop, extname(desktop))
const media = new Map(
  [desktop, mobile].map((name) => {
    assert.equal(
      name,
      basename(name),
      `Pass a filename inside renders/${edition}`
    )
    assert.ok(/\.(mp4|webm)$/.test(name), "Expected MP4 or WebM")
    return ["/" + name, readFileSync(new URL(name, out))]
  })
)
const server = createServer((req, res) => {
  const bytes = media.get(req.url)
  if (!bytes) {
    res.setHeader("Content-Type", "text/html; charset=utf-8")
    res.end(
      '<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0"><video muted playsinline style="display:block;width:100%"></video>'
    )
    return
  }
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "")
  const start = Number(range?.[1] ?? 0)
  const end = range?.[2]
    ? Math.min(Number(range[2]), bytes.length - 1)
    : bytes.length - 1
  if (start > end) {
    res.writeHead(416, { "Content-Range": "bytes */" + bytes.length }).end()
    return
  }
  res.writeHead(range ? 206 : 200, {
    "Accept-Ranges": "bytes",
    "Content-Type": req.url.endsWith(".webm") ? "video/webm" : "video/mp4",
    "Content-Length": end - start + 1,
    ...(range
      ? { "Content-Range": "bytes " + start + "-" + end + "/" + bytes.length }
      : {}),
  })
  res.end(bytes.subarray(start, end + 1))
})

async function open(browser, width, filename) {
  const page = await browser.newPage({ viewport: { width, height: 780 } })
  await page.goto("http://127.0.0.1:" + server.address().port)
  await page.locator("video").evaluate((v, path) => {
    v.src = path
  }, "/" + filename)
  await page.waitForFunction(
    () => document.querySelector("video").readyState >= 2
  )
  return page
}

async function sample(
  page,
  { start = 0, end = 50, rate = 1, times, width = 320 }
) {
  const result = await page.locator("video").evaluate(
    (v, { start, end, rate, times, width }) =>
      new Promise((resolve, reject) => {
        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = Math.round((width * 9) / 16)
        const ctx = canvas.getContext("2d")
        const frames = []
        let before
        let callbacks = 0
        let wallStart
        let frameRequest
        const timer = setTimeout(
          () => reject(new Error("Playback timeout")),
          ((end - start) / rate) * 1000 + 15000
        )
        function finish() {
          clearTimeout(timer)
          v.removeEventListener("ended", finish)
          v.cancelVideoFrameCallback(frameRequest)
          v.pause()
          const after = v.getVideoPlaybackQuality()
          resolve({
            rate,
            start,
            end,
            frames,
            callbacks,
            ended: v.ended,
            duration: v.duration,
            mediaEnd: v.currentTime,
            wallSeconds: (performance.now() - wallStart) / 1000,
            presented: after.totalVideoFrames - before.totalVideoFrames,
            dropped: after.droppedVideoFrames - before.droppedVideoFrames,
          })
        }
        function frame(_now, { mediaTime }) {
          callbacks++
          const target = times[frames.length]
          if (target !== undefined && mediaTime >= target - 0.0005) {
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height)
            frames.push({
              target,
              time: mediaTime,
              data: canvas.toDataURL("image/jpeg", 0.9).split(",")[1],
            })
          }
          if (mediaTime >= end) finish()
          else frameRequest = v.requestVideoFrameCallback(frame)
        }
        function play() {
          before = v.getVideoPlaybackQuality()
          v.playbackRate = rate
          wallStart = performance.now()
          v.addEventListener("ended", finish)
          frameRequest = v.requestVideoFrameCallback(frame)
          v.play().catch(reject)
        }
        if (Math.abs(start - v.currentTime) < 0.001) play()
        else {
          v.addEventListener("seeked", play, { once: true })
          v.currentTime = start
        }
      }),
    { start, end, rate, times, width }
  )
  assert.ok(result.mediaEnd >= Math.min(end - 0.04, result.duration))
  assert.equal(result.frames.length, times.length, "Missed playback samples")
  assert.ok(
    result.frames.every(({ time, target }) => Math.abs(time - target) < 0.12),
    "Late playback samples"
  )
  assert.ok(
    result.dropped / result.presented < 0.05,
    "Playback dropped " +
      result.dropped +
      " of " +
      result.presented +
      " frames at " +
      start
  )
  return result
}

async function sheet(name, runs, width, columns) {
  const frames = runs.flatMap(({ frames }) => frames)
  const height = Math.round((width * 9) / 16)
  const rowHeight = height + 21
  const overlays = frames.flatMap(({ time, data }, index) => {
    const left = (index % columns) * width
    const top = Math.floor(index / columns) * rowHeight
    return [
      { input: Buffer.from(data, "base64"), left, top },
      {
        input: Buffer.from(
          '<svg width="' +
            width +
            '" height="21"><text x="8" y="15" fill="#e2e8f0" font-size="13" font-family="sans-serif">' +
            time.toFixed(3) +
            "s</text></svg>"
        ),
        left,
        top: top + height,
      },
    ]
  })
  const path = new URL(stem + "-" + name + ".jpg", out)
  writeFileSync(
    path,
    await sharp({
      create: {
        width: columns * width,
        height: Math.ceil(frames.length / columns) * rowHeight,
        channels: 3,
        background: "#101828",
      },
    })
      .composite(overlays)
      .jpeg({ quality: 91 })
      .toBuffer()
  )
  console.log(path.href)
}

const beats = [
  1.5, 2.5, 6.3, 7.4, 9, 11.8, 13.8, 15.5, 18.6, 20.6, 21.6, 23.9, 25, 31.8,
  32.8, 33.8, 35.8, 37.5, 38.6, 40.6, 42, 45, 48,
]
const transitions = [
  [2.37, 2.43, 2.5, 2.63, 2.77],
  [16.24, 16.37, 16.5, 16.67, 16.93],
  [21.6, 22.17, 22.77, 23.33, 23.9],
  [32.6, 32.7, 32.77, 32.8, 32.93],
  [37.25, 37.5, 37.83, 38.17, 38.6],
  [40.5, 40.63, 40.73, 40.8, 41],
]
const stats = ({ frames, ...metrics }) => ({
  ...metrics,
  samples: frames.map(({ target, time }) => ({ target, time })),
})
const edge =
  (process.env["ProgramFiles(x86)"] ?? "C:/Program Files (x86)") +
  "/Microsoft/Edge/Application/msedge.exe"

let browser
try {
  server.listen(0, "127.0.0.1")
  await once(server, "listening")
  browser = await chromium.launch({
    executablePath:
      process.env.BROWSER_PATH || (existsSync(edge) ? edge : undefined),
  })
  const page = await open(browser, 1280, desktop)
  const full = await sample(page, { times: beats })
  assert.equal(full.ended, true, "1x playback must reach the end")
  await sheet("playback-1x", [full], 320, 4)
  const slow = []
  for (const times of transitions) {
    slow.push(
      await sample(page, {
        start: times[0] - 0.12,
        end: times.at(-1) + 0.07,
        rate: 0.25,
        times,
      })
    )
  }
  await sheet("playback-025x", slow, 320, 5)
  await page.close()
  const narrow = await open(browser, 360, mobile)
  assert.equal(
    await narrow.locator("video").evaluate((v) => v.clientWidth),
    360
  )
  // Play continuously: short seek windows count discarded decoder preroll
  // as dropped frames on some H.264 implementations.
  const small = [
    await sample(narrow, {
      times: [7.4, 13.8, 23.9, 32.8, 37.5, 48],
      width: 360,
    }),
  ]
  assert.equal(small[0].ended, true)
  await sheet("playback-360px", small, 360, 2)
  const report = {
    desktop,
    mobile,
    full: stats(full),
    slow: slow.map(stats),
    small: small.map(stats),
  }
  writeFileSync(
    new URL(stem + "-playback.json", out),
    JSON.stringify(report, null, 2) + "\n"
  )
  console.log(
    "Full 1x playback:",
    full.wallSeconds.toFixed(2) + "s",
    full.presented + " frames",
    full.dropped + " dropped"
  )
} finally {
  await browser?.close()
  server.close()
}
