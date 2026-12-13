import { globSync, mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { bundle } from "@remotion/bundler"
import {
  getCompositions,
  openBrowser,
  renderMedia,
  renderStill,
} from "@remotion/renderer"
import sharp from "sharp"

const task = process.argv[2] ?? "study"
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
  const options = {
    serveUrl,
    puppeteerInstance,
    chromiumOptions,
    browserExecutable,
  }
  const list = await getCompositions(serveUrl, options)
  console.log(
    list.map(({ id, width, height, fps, durationInFrames }) => ({
      id,
      width,
      height,
      fps,
      durationInFrames,
    }))
  )
  const get = (id) => list.find((c) => c.id === id)
  if (task === "verify") {
    await still("Preview", 16.6, "repeat-a")
    await still("Preview", 16.6, "repeat-b")
    await still("Master", 39, "KeyVisual")
    const { readFileSync } = await import("node:fs")
    if (
      !readFileSync("renders/repeat-a.png").equals(
        readFileSync("renders/repeat-b.png")
      )
    )
      throw Error("Frame 498 mismatch")
    console.log("Frame 498: identical PNG bytes")
  }
  if (["Animatic", "Preview", "Master"].includes(task)) {
    const composition = get(task)
    let last = -1
    await renderMedia({
      ...options,
      composition,
      outputLocation: "renders/" + (process.argv[3] ?? task) + ".mp4",
      codec: "h264",
      colorSpace: "bt709",
      imageFormat: "jpeg",
      jpegQuality: task === "Animatic" ? 91 : 98,
      crf: task === "Master" ? 15 : 17,
      concurrency: Number(
        process.env.FILM_WORKERS ?? (task === "Master" ? 3 : 4)
      ),
      audioBitrate: "256k",
      onProgress: ({ renderedFrames }) => {
        const n = Math.floor(
          (renderedFrames / composition.durationInFrames) * 20
        )
        if (n > last) {
          console.log(task, n * 5 + "%")
          last = n
        }
      },
    })
  }
  if (task === "styles") {
    const dir = process.argv[3] ?? "styleframes"
    mkdirSync("renders/" + dir, { recursive: true })
    const times = [2.9, 4.9, 6.9, 9.7, 12.6, 16.6, 24.3, 30.1, 34.5, 39]
    const inputs = []
    for (let i = 0; i < times.length; i += 2) {
      await Promise.all(
        [i, i + 1].map(async (j) => {
          const name = dir + "/shot" + j
          await still("Preview", times[j], name)
          inputs.push({
            input: await sharp("renders/" + name + ".png")
              .resize(600)
              .png()
              .toBuffer(),
            left: (j % 2) * 600,
            top: Math.floor(j / 2) * 338,
          })
        })
      )
    }
    await sharp({
      create: { width: 1200, height: 1690, channels: 3, background: "white" },
    })
      .composite(inputs)
      .png()
      .toFile("renders/" + dir + "/board.png")
  }
  async function still(id, sec, name, inputProps = {}) {
    const composition = get(id)
    const output = "renders/" + name + ".png"
    await renderStill({
      ...options,
      composition: {
        ...composition,
        props: { ...composition.props, ...inputProps },
      },
      inputProps,
      frame: Math.round(sec * composition.fps),
      output,
    })
    console.log(output)
  }
  if (task === "study") {
    mkdirSync("renders", { recursive: true })
    for (let i = 0; i < 3; i++)
      await still("Study", 0, "study" + i, { variant: i })
    const inputs = await Promise.all(
      [0, 1, 2].map(async (i) => ({
        input: await sharp("renders/study" + i + ".png")
          .resize(540)
          .png()
          .toBuffer(),
        left: i * 540,
        top: 0,
      }))
    )
    await sharp({
      create: { width: 1620, height: 304, channels: 3, background: "white" },
    })
      .composite(inputs)
      .png()
      .toFile("renders/studies.png")
  }
} finally {
  await puppeteerInstance.close({ silent: true })
}
