import {
  copyFileSync,
  existsSync,
  globSync,
  mkdirSync,
  writeFileSync,
} from "node:fs"
import { resolve } from "node:path"
import { bundle } from "@remotion/bundler"
import {
  getCompositions,
  openBrowser,
  renderMedia,
  renderStill,
} from "@remotion/renderer"
import sharp from "sharp"

const [task = "proof", ...seconds] = process.argv.slice(2)
const edition = process.env.FILM_VERSION ?? "v4"
if (edition !== "v4" && edition !== "v5") {
  throw new Error("FILM_VERSION must be v4 or v5")
}
if (!["proof", "detail", "still", "Draft", "Master"].includes(task)) {
  throw new Error("Use proof, detail, still, Draft or Master")
}
const stillTimes = seconds.map(Number)
if (
  task === "still" &&
  (!stillTimes.length ||
    seconds.some((s) => !s.trim()) ||
    stillTimes.some((s) => !Number.isFinite(s) || s < 0))
) {
  throw new Error("Pass one or more times in seconds, e.g. still 6.3 9 37.5")
}
if (edition === "v4") await import("./materials.mjs")
const out = `renders/${edition}/`
mkdirSync(out, { recursive: true })
mkdirSync("public/v4", { recursive: true })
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
  copyFileSync(
    "node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
    "public/v4/pretendard.woff2"
  )
  // Read the approved logo plates if present; a clean checkout can recreate
  // both plates from the same Three composition without touching V3 output.
  const marks = [
    ["LogoUpper", "upper"],
    ["LogoLower", "lower"],
  ]
  if (marks.every(([, name]) => existsSync("public/" + name + ".png"))) {
    for (const [, name] of marks)
      copyFileSync("public/" + name + ".png", "public/v4/" + name + ".png")
  } else {
    const serveUrl = await bundle({ entryPoint: resolve("src/mark.tsx") })
    const options = {
      serveUrl,
      puppeteerInstance,
      browserExecutable,
      chromiumOptions,
    }
    const marksComps = await getCompositions(serveUrl, options)
    for (const [id, name] of marks) {
      const composition = marksComps.find((c) => c.id === id)
      await renderStill({
        ...options,
        composition,
        frame: 0,
        output: "public/v4/" + name + ".png",
        imageFormat: "png",
      })
    }
  }
  const serveUrl = await bundle({ entryPoint: resolve("src/v4/index.tsx") })
  const base = {
    serveUrl,
    puppeteerInstance,
    browserExecutable,
    chromiumOptions,
    inputProps: edition === "v5" ? { edition } : {},
  }
  const comps = await getCompositions(serveUrl, base)
  const composition = comps.find(
    (c) => c.id === (task === "Draft" ? "Draft" : "Master")
  )
  if (!composition) throw new Error("Missing film composition")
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
            scale: 1,
          })
          writeFileSync(out + frame(t) + ".png", buffer)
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
      "proof",
      [
        1.5, 2.5, 6.3, 7.4, 9, 11.8, 13.8, 15.5, 18.6, 20.6, 21.6, 23.9, 25,
        31.8, 32.8, 33.8, 35.8, 37.5, 38.6, 40.6, 42, 45, 48,
      ],
      4,
      400
    )
  } else if (task === "detail") {
    await grid(
      "detail",
      [
        11.17, 11.43, 12.12, 13.8, 16.1, 21.53, 21.83, 22, 22.13, 22.23, 22.33,
        22.4, 22.5, 22.87, 23.9, 26.53, 32.37, 32.8, 37.5, 38.4, 40.3, 40.5,
        40.63, 40.73, 40.77, 40.8, 40.83, 40.97,
      ],
      4,
      384
    )
  } else if (task === "still") {
    if (stillTimes.some((t) => frame(t) >= composition.durationInFrames)) {
      throw new Error("A still time exceeds the last frame")
    }
    await grid(
      "still",
      [...new Set(stillTimes.map(frame))].map((f) => f / composition.fps),
      4,
      384
    )
  } else {
    const tmp = out + task + ".mp4"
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
      concurrency: Number(process.env.FILM_WORKERS ?? 5),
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
  }
} finally {
  await puppeteerInstance.close({ silent: true })
}
