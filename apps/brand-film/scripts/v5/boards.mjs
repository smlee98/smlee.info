import { mkdirSync } from "node:fs"
import sharp from "sharp"

const review = "review/v5/"
mkdirSync(review, { recursive: true })
const heroes = ["sphere", "check", "page", "report", "target"]
const family = [
  "enter",
  "check",
  "repeat",
  "waiting",
  "report",
  "write",
  "search",
  "wave",
  "nodes",
  "page",
  "picked",
  "reply",
  "sphere",
  "target",
  "pending",
  "done",
]
const source = (name) => "public/v5/" + name + ".png"
async function board(file, columns, rows, getPlate, labels) {
  const side = 424
  const header = labels ? 92 : 0
  const layers = []
  if (labels)
    for (const [i, label] of labels.entries()) {
      layers.push({
        input: Buffer.from(
          '<svg height="90" width="424"><text x="40" y="62" font-size="25" font-family="sans-serif" font-weight="600" fill="' +
            (i === 2 ? "#84c0ff" : "#d3dff5") +
            '">' +
            label +
            "</text></svg>"
        ),
        top: 0,
        left: side * i,
      })
    }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const src = getPlate(x, y)
      const img = sharp(src)
      const { height, width, hasAlpha } = await img.metadata()
      if (width !== height || !hasAlpha || (labels && width < 1024))
        throw Error("Invalid plate: " + src)
      layers.push({
        input: await img.resize(side).png().toBuffer(),
        left: x * side,
        top: y * side + header,
      })
    }
  }
  await sharp({
    create: {
      width: side * columns,
      height: side * rows + header,
      channels: 3,
      background: "#0d192e",
    },
  })
    .composite(layers)
    .jpeg({ quality: 95, chromaSubsampling: "4:4:4" })
    .toFile(review + file + ".jpg")
}
await board(
  "lighting",
  3,
  heroes.length,
  (x, y) =>
    x === 2
      ? source(heroes[y])
      : "renders/v5/" + (x ? "B" : "A") + "-" + heroes[y] + ".png",
  ["A    /    Diffuse", "B    /    High contrast", "D    /    Final"]
)
await board("objects", 4, 4, (x, y) => source(family[y * 4 + x]))
