// Orthographic studio plates. Differentiate a height field to shade the actual
// bevels and recessed rings, independently of the final on-screen scale.
import { mkdirSync } from "node:fs"
import sharp from "sharp"

const size = 768
const out = "public/v4/"
mkdirSync(out, { recursive: true })
const saturate = (x) => Math.max(0, Math.min(1, x))
const bell = (x) => Math.exp(-x * x)
const blue = [
  [20, 46, 171],
  [25, 86, 225],
  [46, 135, 251],
  [103, 189, 255],
  [187, 231, 255],
]
const pearl = [
  [117, 158, 228],
  [167, 199, 245],
  [215, 234, 255],
  [243, 250, 255],
  [255, 255, 255],
]

function profile(kind, r) {
  if (kind === "ball") return Math.sqrt(Math.max(0, 1 - r * r))
  const bevel = Math.max(0, (r - 0.83) / 0.17)
  const face =
    0.15 * (1 - r * r) + 0.13 * Math.sqrt(Math.max(0, 1 - bevel * bevel))
  if (kind === "tile") return face
  return (
    face +
    0.09 * bell(r / 0.27) -
    0.043 * bell((r - 0.32) / 0.042) -
    0.05 * bell((r - 0.645) / 0.052)
  )
}

function render(kind, light) {
  const data = Buffer.alloc(size * size * 4)
  const power = kind === "tile" ? 4.8 : 2
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = (2 * i + 1) / size - 1,
        y = (2 * j + 1) / size - 1
      const r = (Math.abs(x) ** power + Math.abs(y) ** power) ** (1 / power)
      if (r >= 1) continue
      const slope =
        (profile(kind, r - 0.001) - profile(kind, r + 0.001)) / 0.002
      const nx = slope * Math.sign(x) * Math.abs(x / r) ** (power - 1)
      const ny = slope * Math.sign(y) * Math.abs(y / r) ** (power - 1)
      const nz = 1 / Math.hypot(nx, ny, 1)
      // Broad overhead key, narrow grazing strip and a cool floor card.
      const key = (0.66 - 0.44 * nx - 0.61 * ny) * nz
      const fill = kind === "ball" ? 0.15 : 0.34
      const diffuse = 0.24 + 0.45 * key - fill * (0.55 * x + 0.84 * y)
      const rim = (1 - nz) ** 2
      const shine =
        (kind === "ball" ? 0.56 : 0.26) *
          bell((nx * nz + 0.32) / 0.36) *
          bell((ny * nz + 0.58) / 0.21) +
        0.16 * bell((ny * nz + 0.84) / 0.1) * bell((nx * nz + 0.1) / 0.65)
      const bounce =
        0.34 * bell((ny * nz - 0.9) / 0.14) * bell((nx * nz - 0.08) / 0.79)
      const groove =
        kind === "goal"
          ? 0.22 * (bell((r - 0.32) / 0.026) + bell((r - 0.645) / 0.032))
          : 0
      const colors =
        light || (kind === "goal" && r > 0.32 && r < 0.645) ? pearl : blue
      const index = saturate(diffuse - groove) * 3.999
      const low = Math.floor(index)
      const p = (j * size + i) * 4
      for (let k = 0; k < 3; k++) {
        const base =
          colors[low][k] + (colors[low + 1][k] - colors[low][k]) * (index - low)
        const reflection = [186, 226, 255][k]
        data[p + k] = Math.round(
          base +
            (255 - base) * shine +
            (reflection - base) * (0.65 * rim + bounce)
        )
      }
      data[p + 3] = Math.round(255 * saturate(((1 - r) * size) / 2))
    }
  return sharp(data, { raw: { width: size, height: size, channels: 4 } })
}
for (const [name, kind, light] of [
  ["sphere", "ball", false],
  ["porcelain", "ball", true],
  ["tile", "tile", false],
  ["ivory", "tile", true],
  ["target", "goal", false],
]) {
  await render(kind, light)
    .png()
    .toFile(out + name + ".png")
}
