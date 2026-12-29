import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import sharp from "sharp"

const out = fileURLToPath(new URL(`../../renders/v5/`, import.meta.url))
const rec709 = [
  "-pix_fmt",
  "yuv420p",
  "-colorspace",
  "bt709",
  "-color_primaries",
  "bt709",
  "-color_trc",
  "bt709",
]
const input = [
  "-loglevel",
  "error",
  "-y",
  "-i",
  "Master.mp4",
  "-map",
  "0:v:0",
  "-an",
]
function encode(name, args) {
  execFileSync(ffmpeg.path, [...input, ...args, name], {
    cwd: out,
    stdio: "inherit",
  })
  console.log(name)
}

// Preserve the quality of the already encoded H.264 master; only remux it.
encode("film.mp4", ["-c:v", "copy", "-movflags", "+faststart"])
encode("mobile.mp4", [
  "-vf",
  "scale=960:540:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709",
  "-c:v",
  "libx264",
  "-preset",
  "medium",
  "-crf",
  "17",
  "-movflags",
  "+faststart",
  ...rec709,
])
encode("film.webm", [
  "-c:v",
  "libvpx-vp9",
  "-threads",
  "6",
  "-tile-columns",
  "2",
  "-row-mt",
  "1",
  "-deadline",
  "good",
  "-cpu-used",
  "4",
  "-crf",
  "22",
  "-b:v",
  "0",
  ...rec709,
])

const still = execFileSync(
  ffmpeg.path,
  [
    ...input,
    "-ss",
    "48",
    "-vf",
    "scale=iw:ih:in_color_matrix=bt709",
    "-frames:v",
    "1",
    "-f",
    "image2pipe",
    "-c:v",
    "png",
    "-threads",
    "1",
    "pipe:1",
  ],
  { cwd: out, maxBuffer: 16 * 1024 * 1024 }
)
await sharp(still)
  .jpeg({ quality: 91, mozjpeg: true })
  .toFile(
    fileURLToPath(new URL(`../../renders/v5/poster.jpg`, import.meta.url))
  )
console.log("poster.jpg")
