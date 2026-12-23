import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync, statSync, writeFileSync } from "node:fs"
import { basename } from "node:path"
import { fileURLToPath } from "node:url"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import ffprobe from "@ffprobe-installer/ffprobe"
import sharp from "sharp"

const edition = process.env.FILM_VERSION ?? "v4"
if (edition !== "v4" && edition !== "v5") {
  throw new Error("FILM_VERSION must be v4 or v5")
}
const out = fileURLToPath(new URL(`../../renders/${edition}/`, import.meta.url))
const expected = {
  "Master.mp4": [1920, 1080, "h264"],
  "film.mp4": [1920, 1080, "h264"],
  "film.webm": [1920, 1080, "vp9"],
  "mobile.mp4": [960, 540, "h264"],
}

function fastStart(bytes) {
  for (let pos = 0; pos + 8 <= bytes.length;) {
    const atom = bytes.toString("ascii", pos + 4, pos + 8)
    if (atom === "moov") return true
    if (atom === "mdat") return false
    const width = bytes.readUInt32BE(pos)
    const size =
      width === 1 && pos + 16 <= bytes.length
        ? Number(bytes.readBigUInt64BE(pos + 8))
        : width
    if (size < (width === 1 ? 16 : 8) || pos + size > bytes.length) return false
    pos += size
  }
  return false
}

function inspect(file) {
  assert.equal(
    file,
    basename(file),
    `Pass a filename inside renders/${edition}`
  )
  const [width, height, codec] =
    expected[file] ??
    expected[file.endsWith(".webm") ? "film.webm" : "film.mp4"]
  const { streams, format, packets } = JSON.parse(
    execFileSync(
      ffprobe.path,
      [
        "-v",
        "error",
        "-show_streams",
        "-show_format",
        "-show_packets",
        "-show_entries",
        "packet=pts_time",
        "-of",
        "json",
        file,
      ],
      { cwd: out }
    )
  )
  assert.equal(streams.length, 1, file + ": must be silent")
  const [video] = streams
  assert.equal(video.codec_name, codec, file)
  assert.equal(video.codec_type, "video", file)
  assert.equal(video.width, width, file)
  assert.equal(video.height, height, file)
  assert.equal(video.r_frame_rate, "30/1", file)
  assert.equal(video.pix_fmt, "yuv420p", file)
  assert.equal(video.color_space, "bt709", file)
  assert.ok(
    Math.abs(Number(format.duration) - 50) <= 0.002,
    file + ": duration"
  )
  const times = packets
    .map(({ pts_time }) => Number(pts_time))
    .sort((a, b) => a - b)
  assert.equal(times.length, 1500, file + ": encoded frame count")
  assert.ok(
    times.every((time, frame) => Math.abs(time - frame / 30) < 0.0011),
    file + ": discontinuous timestamps"
  )
  const path = new URL(
    file,
    new URL(`../../renders/${edition}/`, import.meta.url)
  )
  const hasFastStart = file.endsWith(".mp4")
    ? fastStart(readFileSync(path))
    : null
  if (file === "film.mp4" || file === "mobile.mp4")
    assert.ok(hasFastStart, file + ": faststart")
  const pixels = execFileSync(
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
      "scale=96:54:flags=area:in_color_matrix=bt709",
      "-pix_fmt",
      "gray",
      "-vsync",
      "0",
      "-f",
      "rawvideo",
      "pipe:1",
    ],
    { cwd: out, maxBuffer: 16 * 1024 * 1024 }
  )
  const frameSize = 96 * 54
  assert.equal(pixels.length, frameSize * 1500, file + ": decoded frame count")
  const uniformFrames = []
  for (let frame = 0; frame < 1500; frame++) {
    const thumbnail = pixels.subarray(
      frame * frameSize,
      (frame + 1) * frameSize
    )
    const high = Math.max(...thumbnail)
    assert.ok(high > 12, file + ": black frame at " + frame / 30)
    if (high - Math.min(...thumbnail) < 8) uniformFrames.push(frame)
  }
  assert.deepEqual(uniformFrames, [], file + ": unexpected blank frame")
  return {
    file,
    bytes: statSync(path).size,
    codec,
    width,
    height,
    fps: 30,
    frames: 1500,
    duration: Number(format.duration),
    audio: "none",
    hasFastStart,
    uniformFrames,
  }
}
const selected = process.argv.slice(2)
const files = selected.length ? selected : Object.keys(expected)
const assets = files.map(inspect)
if (!selected.length) {
  const { width, height, format } = await sharp(
    fileURLToPath(
      new URL(`../../renders/${edition}/poster.jpg`, import.meta.url)
    )
  ).metadata()
  assert.deepEqual([width, height, format], [1920, 1080, "jpeg"])
  writeFileSync(
    new URL(`../../renders/${edition}/qa.json`, import.meta.url),
    JSON.stringify({ assets, poster: { width, height, format } }, null, 2) +
      "\n"
  )
}
console.table(assets)
