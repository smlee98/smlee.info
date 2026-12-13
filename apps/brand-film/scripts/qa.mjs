import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import ffprobe from "@ffprobe-installer/ffprobe"
import sharp from "sharp"

const web = "../../public/brand-film/"
const report = []
const decode = (file, ...args) =>
  execFileSync(
    ffmpeg.path,
    ["-v", "error", "-xerror", "-i", file, ...args, "pipe:1"],
    { maxBuffer: 64 * 1024 * 1024 }
  )
const pcm = (file) =>
  new Int16Array(
    Uint8Array.from(
      decode(file, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le")
    ).buffer
  )
const score = pcm("public/score.wav")
function testAudio(file) {
  const mix = pcm(file)
  assert(Math.abs(mix.length - score.length) < 800, "Audio length: " + file)
  const correlations = [3.6, 6.1, 11.5, 16, 20, 24, 26, 32, 36].map((t) => {
    let product = 0,
      a = 0,
      b = 0
    for (let i = t * 8000 - 400; i < t * 8000 + 1600; i++) {
      product += score[i] * mix[i]
      a += score[i] ** 2
      b += mix[i] ** 2
    }
    return product / Math.sqrt(a * b)
  })
  const min = Math.min(...correlations)
  assert(min > 0.92, "Cue mismatch " + file + ": " + correlations.join(", "))
  return min
}
function testVideo(file, width, fps, audio) {
  const probe = (...flags) =>
    JSON.parse(
      execFileSync(
        ffprobe.path,
        ["-v", "error", "-of", "json", ...flags, file],
        { maxBuffer: 16 * 1024 * 1024 }
      )
    )
  const { streams, format } = probe("-show_streams", "-show_format")
  const video = streams.find((s) => s.codec_type === "video")
  const sound = streams.find((s) => s.codec_type === "audio")
  assert.equal(!!sound, audio)
  assert.equal(video.width, width)
  assert.equal(video.height, (width * 9) / 16)
  assert.equal(video.color_space, "bt709")
  const [n, d] = video.r_frame_rate.split("/").map(Number)
  assert.equal(n / d, fps)
  assert(Math.abs(+format.duration - 40) < 0.05, "duration: " + format.duration)
  const stamps = probe(
    "-select_streams",
    "v:0",
    "-show_entries",
    "packet=pts_time",
    "-show_packets"
  )
    .packets.map((p) => +p.pts_time)
    .sort((a, b) => a - b)
  assert.equal(stamps.length, 40 * fps)
  assert(
    stamps.every((v, i) => Math.abs(v - stamps[0] - i / fps) < 0.0011),
    "PTS discontinuity"
  )
  // Decode every frame: detect missing pictures, one-frame blackouts and unexpected flashes.
  const pixels = decode(
    file,
    "-an",
    "-vf",
    "scale=96:54:flags=area",
    "-pix_fmt",
    "gray",
    "-vsync",
    "0",
    "-f",
    "rawvideo"
  )
  const size = 96 * 54
  assert.equal(pixels.length, size * 40 * fps)
  let minLuma = 255,
    stillDelta = 0
  const changes = []
  for (let i = 0; i < 40 * fps; i++) {
    let sum = 0,
      delta = 0
    for (let j = i * size; j < (i + 1) * size; j++) {
      sum += pixels[j]
      if (i) delta += Math.abs(pixels[j] - pixels[j - size])
    }
    minLuma = Math.min(minLuma, sum / size)
    if (i > 38 * fps) stillDelta = Math.max(stillDelta, delta / size)
    if (delta / size > 32) changes.push([i, Math.round(delta / size)])
  }
  assert(minLuma > 12, "Black frame")
  assert(stillDelta < 1.5, "Signature is moving")
  report.push({
    file,
    width,
    height: video.height,
    fps,
    frames: stamps.length,
    duration: format.duration,
    video: video.codec_name,
    space: video.color_space,
    audio: sound?.codec_name ?? "silent",
    minLuma,
    stillDelta,
    changes,
    cueCorrelation: audio ? testAudio(file) : null,
  })
  console.log(report.at(-1))
}
const videos = ["Preview", "film.mp4", "mobile.mp4", "film.webm", "Master"]
const selected = process.argv.slice(2)
for (const name of selected) {
  assert(videos.includes(name), "Unknown video: " + name)
}
for (const name of selected.length ? selected : videos) {
  testVideo(
    name.includes(".") ? web + name : "renders/" + name + ".mp4",
    name === "Master" ? 3840 : name === "mobile.mp4" ? 960 : 1920,
    name === "Master" ? 60 : 30,
    name === "Master" || name === "Preview"
  )
}
assert(
  readFileSync("renders/repeat-a.png").equals(
    readFileSync("renders/repeat-b.png")
  )
)
assert.equal((await sharp("renders/KeyVisual.png").metadata()).width, 3840)
assert.equal((await sharp(web + "poster.jpg").metadata()).width, 1920)
writeFileSync(
  "renders/qa" + (selected.length ? "-" + selected.join("-") : "") + ".json",
  JSON.stringify(report, null, 2)
)
