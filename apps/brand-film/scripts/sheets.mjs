import { execFileSync } from "node:child_process"
import { mkdirSync } from "node:fs"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import ffprobe from "@ffprobe-installer/ffprobe"

const id = process.argv[2] ?? "Preview"
const file = "renders/" + id + ".mp4"
const rate = execFileSync(ffprobe.path, [
  "-v",
  "error",
  "-select_streams",
  "v",
  "-show_entries",
  "stream=r_frame_rate",
  "-of",
  "csv=p=0",
  file,
])
  .toString()
  .trim()
const [n, d] = rate.split("/").map(Number)
const fps = n / d
mkdirSync("renders/contact-sheets", { recursive: true })
const sheet = (name, expr, width, layout) =>
  execFileSync(
    ffmpeg.path,
    [
      "-loglevel",
      "error",
      "-y",
      "-i",
      file,
      "-vf",
      "select='" +
        expr +
        "',scale=" +
        width +
        ":-1:flags=lanczos,tile=" +
        layout +
        ":padding=2:color=white",
      "-frames:v",
      "1",
      "renders/contact-sheets/" + id + "-" + name + ".png",
    ],
    { stdio: "inherit" }
  )
sheet("story", "not(mod(n," + fps + "))", 320, "5x8")
const cuts = [4, 8, 14, 20, 26, 32, 36]
const frames = cuts.flatMap((s) =>
  Array.from({ length: 11 }, (_, i) => Math.round(fps * (s + (i - 5) / 10)))
)
sheet("cuts", frames.map((f) => "eq(n," + f + ")").join("+"), 176, "11x7")
