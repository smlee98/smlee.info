import { stroke, type Ctx, type Paint } from "../draw"
import type { Parts } from "../identity"

export type Artwork = Parts & {
  studio?: Record<string, HTMLImageElement>
} & Record<
    "sphere" | "porcelain" | "tile" | "ivory" | "target",
    HTMLImageElement
  >

export function plate(
  c: Ctx,
  image: HTMLImageElement,
  x: number,
  y: number,
  r: number,
  shade = 0
) {
  if (r <= 0) return
  c.save()
  if (shade) {
    const scale = Math.hypot(c.getTransform().a, c.getTransform().b)
    c.shadowColor = "rgba(3,31,101," + shade + ")"
    c.shadowBlur = r * 0.29 * scale
    c.shadowOffsetY = r * 0.14 * scale
  }
  c.drawImage(image, x - r, y - r, r * 2, r * 2)
  c.restore()
}

// The longer arm lands a little above the optical centre. The bend has a
// short fillet; dashing a single contour keeps the pen speed continuous.
export function check(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  p = 1,
  color: Paint = "#fff"
) {
  if (p <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(r / 10, r / 10)
  c.setLineDash([29 * p, 90])
  stroke(
    c,
    new Path2D("M-9.65 -.4 L-3.25 5.9 Q-2.46 6.65 -1.7 5.78 L9.9 -6.69"),
    color,
    3.65
  )
  c.restore()
}

export function glyph(
  c: Ctx,
  path: string,
  x: number,
  y: number,
  size: number,
  color: Paint = "white",
  pen = 1.95
) {
  c.save()
  c.translate(x, y)
  c.scale(size / 24, size / 24)
  c.translate(-12, -12)
  stroke(c, new Path2D(path), color, pen)
  c.restore()
}

const outline =
  "M9.3 21H7.5C4.5 21 3.5 20 3.5 17V7C3.5 4 4.5 3 7.5 3H13C16 3 17 4 17 7V8.3M7.5 8H12.5M7.5 12H9"
const tools = [
  "M8 2.65H16Q20 2.65 20 6.65V17.35Q20 21.35 16 21.35H8Q4 21.35 4 17.35V6.65Q4 2.65 8 2.65ZM8 7H12.6M8 16.9V14M12 16.9V10.9M16 16.9V12.6",
  outline +
    "M13.05 20.75L13.76 17.2L19.27 11.28C21 9.55 23.7 12.35 22.07 14.04L16.42 19.96Z",
  outline +
    "M20.55 15A4.1 4.1 0 1 1 12.35 15A4.1 4.1 0 1 1 20.55 15ZM19.38 17.92L22.15 20.7",
  "M3.4 10.2V13.8M7.7 6.4V17.6M12 3.2V20.8M16.3 7.6V16.4M20.6 10.3V13.7",
  "M8.6 12A2.95 2.95 0 1 1 2.7 12A2.95 2.95 0 1 1 8.6 12ZM21.2 5.6A2.95 2.95 0 1 1 15.3 5.6A2.95 2.95 0 1 1 21.2 5.6ZM21.2 18.4A2.95 2.95 0 1 1 15.3 18.4A2.95 2.95 0 1 1 21.2 18.4ZM8.6 12C13.4 12 10.5 5.6 15.3 5.6M8.6 12C13.4 12 10.5 18.4 15.3 18.4",
]
export function tool(
  c: Ctx,
  art: Artwork,
  x: number,
  y: number,
  id: number,
  k: number,
  angle = 0
) {
  if (k <= 0) return
  if (art.studio) {
    const name = ["report", "write", "search", "wave", "nodes"][id]
    const pose = Math.round(Math.min(1, Math.max(0, angle / 0.13)) * 6)
    const image = art.studio[pose ? name + "-" + pose : name]
    plate(c, image, x, y, k * 105.6)
    return
  }
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.transform(k * (1 - Math.abs(angle) * 0.28), 0, -angle * k * 0.28, k, 0, 0)
  plate(c, art.tile, 0, 0, 88, 0.24)
  glyph(
    c,
    tools[id],
    id === 1 || id === 2 ? -4 : 0,
    0,
    id === 3 ? 112 : 116,
    "white",
    id === 3 ? 2.44 : 1.92
  )
  c.restore()
}
// Trace across the baked ceramic insert, including its contact shadow.
// All studio objects share 4.8 units of film gate around a 4-unit model.
export function traced(
  c: Ctx,
  image: HTMLImageElement,
  x: number,
  y: number,
  r: number,
  p: number
) {
  if (p <= 0 || r <= 0) return
  c.save()
  if (p < 1) {
    c.beginPath()
    c.rect(x - r, y - r, 2 * r * p, 2 * r)
    c.clip()
  }
  plate(c, image, x, y, r * 1.2)
  c.restore()
}

export function orbPlate(
  c: Ctx,
  art: Artwork,
  x: number,
  y: number,
  r: number,
  shade = 0
) {
  plate(c, art.sphere, x, y, art.studio ? r * 1.2 : r, art.studio ? 0 : shade)
}
