import { execFileSync } from "node:child_process"
import { mkdirSync } from "node:fs"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import sharp from "sharp"

// Compare decoded delivery frames, not Remotion previews or source art.
const edition = process.env.FILM_VERSION ?? "v4"
if (edition !== "v4" && edition !== "v5") {
  throw new Error("FILM_VERSION must be v4 or v5")
}
const previous = edition === "v5" ? "v4" : "v3"
const dir = `review/${edition}/`
mkdirSync(dir, { recursive: true })
const versions = [
  edition === "v5"
    ? "renders/v4/film.webm"
    : "../../public/brand-film/v3/film.webm",
  `renders/${edition}/` + (process.argv[2] ?? "film.webm"),
]
const width = 768
const height = 432
for (const [name, times] of [
  ["comparison", [13.8, 23.9, 32.8, 37.5]],
  ["details", edition === "v5" ? [6.3, 9, 20.6, 38.6] : [2.5, 6.3, 20.6, 38.6]],
]) {
  const layers = []
  for (const [j, input] of versions.entries()) {
    const selection = times
      .map((t) => "eq(n," + Math.round(t * 30) + ")")
      .join("+")
    const sheet = execFileSync(
      ffmpeg.path,
      [
        "-loglevel",
        "error",
        "-i",
        input,
        "-vf",
        "select='" +
          selection +
          "',scale=768:432:flags=lanczos:in_color_matrix=bt709,tile=1x4",
        "-frames:v",
        "1",
        "-c:v",
        "png",
        "-f",
        "image2pipe",
        "pipe:1",
      ],
      { maxBuffer: 16 * 1024 * 1024 }
    )
    for (const [i, t] of times.entries()) {
      const left = 24 + j * (width + 16)
      const top = 18 + i * (height + 54)
      const label =
        '<svg width="768" height="36"><text y="24" x="0" font-family="sans-serif" font-weight="bold" font-size="19" fill="' +
        (j ? "#91c5ff" : "#b8c3d4") +
        '">' +
        (j
          ? edition.toUpperCase() + "   /   AFTER"
          : previous.toUpperCase() + "   /   BEFORE") +
        '</text><text x="764" y="24" text-anchor="end" font-family="sans-serif" font-size="18" fill="#ebf2ff">' +
        t.toFixed(1) +
        " s</text></svg>"
      layers.push(
        { input: Buffer.from(label), left, top },
        {
          input: await sharp(sheet)
            .extract({ top: i * height, left: 0, width, height })
            .png()
            .toBuffer(),
          left,
          top: top + 36,
        }
      )
    }
  }
  await sharp({
    create: { width: 1600, height: 1972, channels: 3, background: "#141d2e" },
  })
    .composite(layers)
    .jpeg({ quality: 94, chromaSubsampling: "4:4:4" })
    .toFile(dir + name + ".jpg")
}
