import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync, statSync, writeFileSync } from "node:fs"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import ffprobe from "@ffprobe-installer/ffprobe"
import sharp from "sharp"

const { durationSec, master, scenes } = JSON.parse(
  readFileSync("src/timeline.json", "utf8")
)
const out = "renders/v3"
const webFps = master.fallbackFps
const fullHd = { width: master.width, height: master.height }
const mobile = { width: 960, height: 540, fps: [webFps], codec: "h264" }
const targets = {
  Draft: { file: "Draft.mp4", ...mobile },
  Master: {
    file: "Master.mp4",
    ...fullHd,
    fps: [master.preferredFps, webFps],
    codec: "h264",
  },
  "film.mp4": { file: "film.mp4", ...fullHd, fps: [webFps], codec: "h264" },
  "film.webm": { file: "film.webm", ...fullHd, fps: [webFps], codec: "vp9" },
  "mobile.mp4": { file: "mobile.mp4", ...mobile },
}
const selected = process.argv.slice(2)
for (const name of selected)
  assert(Object.hasOwn(targets, name), `Unknown asset: ${name}`)
const allFinal = selected.length === 0
const names = allFinal
  ? ["Master", "film.mp4", "film.webm", "mobile.mp4"]
  : selected

function hasFastStart(file) {
  const bytes = readFileSync(file)
  for (let pos = 0; pos + 8 <= bytes.length;) {
    const atom = bytes.toString("ascii", pos + 4, pos + 8)
    if (atom === "moov") return true
    if (atom === "mdat") return false
    const size = bytes.readUInt32BE(pos)
    if (size === 1 && pos + 16 <= bytes.length) {
      const extendedSize = Number(bytes.readBigUInt64BE(pos + 8))
      if (extendedSize < 16 || extendedSize > bytes.length - pos) return false
      pos += extendedSize
    } else {
      if (size < 8 || size > bytes.length - pos) return false
      pos += size
    }
  }
  return false
}

function inspect({ file, width, height, fps: allowedFps, codec }) {
  const path = `${out}/${file}`
  const probe = JSON.parse(
    execFileSync(
      ffprobe.path,
      [
        "-v",
        "error",
        "-of",
        "json",
        "-show_streams",
        "-show_format",
        "-show_packets",
        "-show_entries",
        "packet=pts_time",
        path,
      ],
      { maxBuffer: 16 * 1024 * 1024 }
    )
  )
  const [video] = probe.streams
  assert.equal(
    probe.streams.length,
    1,
    `${file}: expected exactly one stream, no audio`
  )
  assert.equal(video.codec_type, "video", file)
  const [num, den] = video.r_frame_rate.split("/").map(Number)
  const fps = num / den
  assert.ok(allowedFps.includes(fps), `${file}: unexpected frame rate ${fps}`)
  assert.equal(video.width, width, file)
  assert.equal(video.height, height, file)
  assert.equal(video.codec_name, codec, file)
  assert.equal(video.pix_fmt, "yuv420p", file)
  assert.equal(video.color_space, "bt709", file)
  const duration = Number(probe.format.duration)
  assert.ok(
    Math.abs(duration - durationSec) <= 0.002,
    `${file}: duration ${duration}s`
  )

  const timestamps = probe.packets
    .map((packet) => Number(packet.pts_time))
    .sort((a, b) => a - b)
  const frameCount = durationSec * fps
  assert.equal(timestamps.length, frameCount, `${file}: encoded frame count`)
  const [tickNum, tickDen] = video.time_base.split("/").map(Number)
  const tolerance = tickNum / tickDen + 0.000001
  assert.ok(
    timestamps.every((seconds, i) => Math.abs(seconds - i / fps) <= tolerance),
    `${file}: timestamp gap or non-zero start`
  )

  const fastStart = file.endsWith(".mp4") ? hasFastStart(path) : null
  if (file !== "Draft.mp4" && fastStart != null) {
    assert.ok(fastStart, `${file}: moov atom must precede mdat`)
  }
  // Decode every frame at thumbnail size so a correct container cannot hide
  // corrupt frames or a black tail. Big changes are review cues, not failures.
  const pixels = execFileSync(
    ffmpeg.path,
    [
      "-v",
      "error",
      "-xerror",
      "-i",
      path,
      "-map",
      "0:v:0",
      "-vf",
      "scale=96:54:flags=area:in_color_matrix=bt709",
      "-pix_fmt",
      "gray",
      "-vsync",
      "0",
      "-f",
      "rawvideo",
      "pipe:1",
    ],
    { maxBuffer: 64 * 1024 * 1024 }
  )
  const frameBytes = 96 * 54
  assert.equal(
    pixels.length,
    frameBytes * frameCount,
    `${file}: decoded frame count`
  )
  let minLuma = 255
  let maxEndDelta = 0
  const sharpChanges = []
  const nearlyUniformFrames = []
  const lastScene = scenes.at(-1)
  const holdStart = lastScene.beats.at(-1).startSec
  for (let i = 0; i < frameCount; i++) {
    let sum = 0
    let min = 255
    let max = 0
    let delta = 0
    const start = i * frameBytes
    for (let j = start; j < start + frameBytes; j++) {
      const p = pixels[j]
      sum += p
      min = Math.min(min, p)
      max = Math.max(max, p)
      if (i) delta += Math.abs(p - pixels[j - frameBytes])
    }
    minLuma = Math.min(minLuma, sum / frameBytes)
    const time = i / fps
    assert.ok(max > 12, `${file}: black frame at ${time.toFixed(3)}s`)
    if (max - min < 8) nearlyUniformFrames.push(i)
    const avgDelta = delta / frameBytes
    if (avgDelta > 32)
      sharpChanges.push({
        frame: i,
        sec: time,
        lumaDelta: Math.round(avgDelta),
      })
    if (time > holdStart) maxEndDelta = Math.max(maxEndDelta, avgDelta)
    if (i === frameCount - 1) {
      assert.ok(max - min >= 8, `${file}: closing frame is blank`)
    }
  }

  return {
    file,
    width,
    height,
    fps,
    duration,
    frameCount,
    codec,
    pixelFormat: video.pix_fmt,
    colorSpace: video.color_space,
    audio: "none",
    bytes: statSync(path).size,
    fastStart,
    minLuma,
    maxEndDelta,
    nearlyUniformFrames,
    sharpChanges,
  }
}

const assets = names.map((name) => inspect(targets[name]))
let poster = null
if (allFinal) {
  const path = `${out}/poster.jpg`
  const metadata = await sharp(path).metadata()
  assert.equal(metadata.format, "jpeg")
  assert.equal(metadata.width, fullHd.width)
  assert.equal(metadata.height, fullHd.height)
  poster = { file: "poster.jpg", ...fullHd, bytes: statSync(path).size }
}

const report = { durationSec, assets, poster }
const path = `${out}/qa${allFinal ? "" : "-" + names.join("-")}.json`
writeFileSync(path, JSON.stringify(report, null, 2) + "\n")
console.table(
  assets.map(({ file, fps, frameCount, bytes, minLuma, fastStart }) => ({
    file,
    fps,
    frameCount,
    bytes,
    minLuma,
    fastStart,
  }))
)
console.log(path)
for (const asset of assets)
  assert.equal(
    asset.nearlyUniformFrames.length,
    0,
    `${asset.file}: review blank frames ${asset.nearlyUniformFrames}`
  )
