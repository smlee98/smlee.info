import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import sharp from "sharp"

const timeline = JSON.parse(readFileSync("src/timeline.json", "utf8"))
const out = "renders/v3"
const input = `${out}/Master.mp4`
const rec709 = [
  "-colorspace",
  "bt709",
  "-color_primaries",
  "bt709",
  "-color_trc",
  "bt709",
]
const mp4 = ["-c:v", "libx264", "-preset", "medium", "-movflags", "+faststart"]

function encode(name, filters, ...args) {
  execFileSync(
    ffmpeg.path,
    [
      "-loglevel",
      "error",
      "-y",
      "-i",
      input,
      "-map",
      "0:v:0",
      "-vf",
      filters,
      "-an",
      "-pix_fmt",
      "yuv420p",
      ...rec709,
      ...args,
      `${out}/${name}`,
    ],
    { stdio: "inherit" }
  )
  console.log(`${out}/${name}`)
}

// Decimate 60 fps to the original 30 fps beats, without blending adjacent cuts.
const webFps = timeline.master.fallbackFps
encode("film.mp4", `fps=${webFps}`, ...mp4, "-crf", "19")
encode(
  "mobile.mp4",
  `fps=${webFps},scale=960:540:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709`,
  ...mp4,
  "-crf",
  "17"
)
encode(
  "film.webm",
  `fps=${webFps}`,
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
  "24",
  "-b:v",
  "0"
)

const poster = execFileSync(
  ffmpeg.path,
  [
    "-v",
    "error",
    "-ss",
    String(timeline.durationSec - 2),
    "-i",
    input,
    "-map",
    "0:v:0",
    "-frames:v",
    "1",
    "-vf",
    "scale=iw:ih:in_color_matrix=bt709",
    "-f",
    "image2pipe",
    "-vcodec",
    "png",
    "-threads",
    "1",
    "pipe:1",
  ],
  { maxBuffer: 16 * 1024 * 1024 }
)
await sharp(poster)
  .jpeg({ quality: 91, mozjpeg: true })
  .toFile(`${out}/poster.jpg`)
console.log(`${out}/poster.jpg`)
