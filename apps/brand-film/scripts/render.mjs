import { execFileSync } from "node:child_process"
import { globSync, mkdirSync, readFileSync, unlinkSync } from "node:fs"
import { resolve } from "node:path"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import { bundle } from "@remotion/bundler"
import {
  getCompositions,
  openBrowser,
  renderMedia,
  renderStill,
} from "@remotion/renderer"
import sharp from "sharp"

const { scenes } = JSON.parse(readFileSync("src/timeline.json", "utf8"))
const task = process.argv[2] ?? "proof"
const out = "renders/v3/"
mkdirSync(out, { recursive: true })
const browserExecutable =
  process.env.CHROME_PATH ??
  globSync(
    (process.env.LOCALAPPDATA ?? "").replaceAll("\\", "/") +
      "/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell.exe"
  ).at(-1)
const chromiumOptions = { gl: process.env.FILM_GL ?? "angle" }
const puppeteerInstance = await openBrowser("chrome", {
  browserExecutable,
  chromiumOptions,
})
try {
  const serveUrl = await bundle({ entryPoint: resolve("src/index.tsx") })
  const base = {
    serveUrl,
    puppeteerInstance,
    browserExecutable,
    chromiumOptions,
  }
  const comps = await getCompositions(serveUrl, base)
  const composition = comps.find(
    (c) => c.id === (task === "Draft" ? "Draft" : "Master")
  )
  const options = { ...base, composition }
  const frame = (sec) => Math.round(sec * composition.fps)
  async function grid(name, times, cols, w) {
    const h = (w * 9) / 16,
      tiles = []
    for (let i = 0; i < times.length; i += 3) {
      await Promise.all(
        times.slice(i, i + 3).map(async (t, j) => {
          const { buffer } = await renderStill({
            ...options,
            frame: frame(t),
            imageFormat: "png",
            scale: 0.5,
          })
          tiles.push({
            input: await sharp(buffer).resize(w).png().toBuffer(),
            left: ((i + j) % cols) * w,
            top: Math.floor((i + j) / cols) * h,
          })
        })
      )
    }
    await sharp({
      create: {
        width: w * cols,
        height: h * Math.ceil(times.length / cols),
        channels: 3,
        background: "#d6dfed",
      },
    })
      .composite(tiles)
      .jpeg({ quality: 92 })
      .toFile(out + name + ".jpg")
    console.log(name, times.length)
  }
  if (task === "proof") {
    await grid(
      "detail",
      [
        5.33, 13.5, 16.62, 17.97, 22.1, 24, 27.88, 28, 28.24, 30.72, 34.65,
        35.19, 40.27, 40.63, 40.81, 40.95, 41.32, 45.82, 46.21, 46.53,
      ],
      4,
      368
    )
    await grid(
      "style",
      [
        0.9, 2.15, 3.65, 7.3, 9.3, 12.6, 15, 18.5, 20.5, 22.3, 24.7, 29.7, 32.3,
        35.7, 39, 41.65, 44.4, 48,
      ],
      3,
      480
    )
    await grid(
      "seams",
      scenes
        .slice(1)
        .flatMap((s) =>
          Array.from({ length: 7 }, (_, i) => s.startSec + (i - 4) / 4)
        ),
      7,
      256
    )
  } else if (task === "Draft" || task === "Master") {
    const tmp = out + task + "-video.mp4"
    let last = -1
    await renderMedia({
      ...options,
      codec: "h264",
      pixelFormat: "yuv420p",
      colorSpace: "bt709",
      muted: true,
      imageFormat: "jpeg",
      jpegQuality: task === "Draft" ? 94 : 99,
      crf: task === "Draft" ? 18 : 14,
      concurrency: Number(process.env.FILM_WORKERS ?? 3),
      outputLocation: tmp,
      onProgress: ({ renderedFrames }) => {
        const n = Math.floor(
          (renderedFrames * 20) / composition.durationInFrames
        )
        if (n > last) {
          console.log(task, n * 5 + "%")
          last = n
        }
      },
    })
    execFileSync(
      ffmpeg.path,
      [
        "-v",
        "error",
        "-y",
        "-i",
        tmp,
        "-an",
        "-c:v",
        "copy",
        "-movflags",
        "+faststart",
        out + task + ".mp4",
      ],
      { stdio: "inherit" }
    )
    unlinkSync(tmp)
  } else throw Error("Use proof, Draft or Master")
} finally {
  await puppeteerInstance.close({ silent: true })
}
