import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import ffprobe from "@ffprobe-installer/ffprobe"
import sharp from "sharp"

const { durationSec, scenes } = JSON.parse(
  readFileSync("src/timeline.json", "utf8")
)
const id = process.argv[2] ?? "Master"
assert(["Draft", "Master"].includes(id), "Use Draft or Master")
const stem = `renders/v3/${id}`
const file = stem + ".mp4"
const rate = execFileSync(ffprobe.path, [
  "-v",
  "error",
  "-select_streams",
  "v:0",
  "-show_entries",
  "stream=r_frame_rate",
  "-of",
  "csv=p=0",
  file,
])
  .toString()
  .trim()
const [num, den] = rate.split("/").map(Number)
const fps = num / den
assert(Number.isFinite(fps) && fps > 0, "Unable to read the input frame rate")

async function sheet(type, timestamps, columns, tileWidth) {
  const tileHeight = (tileWidth * 9) / 16
  const frameSize = tileWidth * tileHeight * 3
  const expr = timestamps.map((t) => `eq(n,${Math.round(t * fps)})`).join("+")
  const frames = execFileSync(
    ffmpeg.path,
    [
      "-v",
      "error",
      "-xerror",
      "-i",
      file,
      "-map",
      "0:v:0",
      "-vf",
      `select='${expr}',scale=${tileWidth}:${tileHeight}:flags=lanczos:in_color_matrix=bt709`,
      "-vsync",
      "0",
      "-an",
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "pipe:1",
    ],
    { maxBuffer: frameSize * (timestamps.length + 1) }
  )
  assert.equal(
    frames.length,
    timestamps.length * frameSize,
    `Missing ${type} samples`
  )
  const gutter = 6
  const labelHeight = 22
  const width = columns * (tileWidth + gutter) + gutter
  const height =
    Math.ceil(timestamps.length / columns) *
      (tileHeight + labelHeight + gutter) +
    gutter
  const composites = []
  const labels = []
  for (const [i, time] of timestamps.entries()) {
    const left = gutter + (i % columns) * (tileWidth + gutter)
    const top =
      gutter + Math.floor(i / columns) * (tileHeight + labelHeight + gutter)
    composites.push({
      input: frames.subarray(i * frameSize, (i + 1) * frameSize),
      raw: { width: tileWidth, height: tileHeight, channels: 3 },
      left,
      top,
    })
    const chapter = scenes.findLast((scene) => scene.startSec <= time)?.id
    labels.push(
      `<text x="${left + 2}" y="${top + tileHeight + 17}">${chapter} / ${time.toFixed(2)}s</text>`
    )
  }
  const overlay = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg"><g font-family="monospace" font-size="14" fill="#1d2939">${labels.join("")}</g></svg>`
  composites.push({ input: Buffer.from(overlay), left: 0, top: 0 })
  const path = `${stem}-${type}.jpg`
  await sharp({ create: { width, height, channels: 3, background: "#e8edf4" } })
    .composite(composites)
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(path)
  console.log(path)
}

await sheet(
  "story",
  Array.from({ length: durationSec }, (_, sec) => sec),
  5,
  320
)
await sheet(
  "cuts",
  scenes
    .slice(1)
    .flatMap(({ startSec }) =>
      Array.from({ length: 11 }, (_, i) => startSec + (i - 5) / 4)
    ),
  11,
  256
)
