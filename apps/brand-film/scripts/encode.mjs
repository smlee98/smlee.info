import { execFileSync } from "node:child_process"
import { mkdirSync, renameSync } from "node:fs"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import sharp from "sharp"

const web = "../../public/brand-film/"
mkdirSync(web, { recursive: true })
const encode = (...args) =>
  execFileSync(
    ffmpeg.path,
    ["-y", "-loglevel", "error", "-i", "renders/Preview.mp4", "-an", ...args],
    { stdio: "inherit" }
  )
const save = ["-movflags", "+faststart"]
const rec709 = [
  "-colorspace",
  "bt709",
  "-color_primaries",
  "bt709",
  "-color_trc",
  "bt709",
]
encode("-c:v", "copy", ...save, "renders/film.mp4")
renameSync("renders/film.mp4", web + "film.mp4")
encode(
  "-vf",
  "scale=960:540:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709",
  ...rec709,
  "-c:v",
  "libx264",
  "-crf",
  "20",
  ...save,
  "renders/mobile.mp4"
)
renameSync("renders/mobile.mp4", web + "mobile.mp4")
await sharp("renders/styleframes/shot9.png")
  .jpeg({ quality: 91, mozjpeg: true })
  .toFile(web + "poster.jpg")
encode(
  "-c:v",
  "libvpx-vp9",
  ...rec709,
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
  "23",
  "-b:v",
  "0",
  "renders/film.webm"
)
renameSync("renders/film.webm", web + "film.webm")
