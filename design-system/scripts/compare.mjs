import { mkdir, readFile } from "node:fs/promises"
import sharp from "sharp"

// Build paired contact sheets from the local audit captures, never from shipped assets.
const root = ".omx/hero"
const source = JSON.parse(await readFile(root + "/survey/catalog.json", "utf8"))
const catalog = JSON.parse(
  await readFile("src/features/system/data/catalog.json", "utf8")
)
const out = root + "/pairs"
await mkdir(out, { recursive: true })
for (const mode of ["light", "dark"]) {
  const bg = mode === "light" ? "#f5f5f5" : "#18181b"
  for (let pos = 0; pos < catalog.length; pos += 24) {
    const items = catalog.slice(pos, pos + 24)
    const layers = []
    for (const [i, item] of items.entries()) {
      const row = source.find((r) => r.slug === item.slug)
      const files = [
        root +
          "/survey/" +
          row.tier.toLowerCase() +
          "-" +
          item.slug +
          "-" +
          mode +
          ".jpg",
        root + "/local/" + item.slug + "-" + mode + ".jpg",
      ]
      const x = (i % 3) * 404
      const y = Math.floor(i / 3) * 146
      layers.push({
        input: Buffer.from(
          '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="20"><text x="3" y="15" font-family="Arial" font-size="13" fill="#888">' +
            item.name +
            "</text></svg>"
        ),
        left: x,
        top: y,
      })
      for (const [j, file] of files.entries()) {
        const input = await sharp(file)
          .resize(198, 122, { fit: "contain", background: bg })
          .jpeg({ quality: 92 })
          .toBuffer()
        layers.push({ input, left: x + j * 200, top: y + 21 })
      }
    }
    await sharp({
      create: {
        width: 1212,
        height: Math.ceil(items.length / 3) * 146,
        channels: 3,
        background: mode === "light" ? "white" : "black",
      },
    })
      .composite(layers)
      .jpeg({ quality: 90 })
      .toFile(out + "/" + mode + "-" + pos + ".jpg")
  }
}
console.log("Paired", catalog.length, "in both themes")
