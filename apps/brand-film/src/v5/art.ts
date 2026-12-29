import { stroke, type Ctx, type Paint } from "../draw"
import type { Parts } from "../identity"

export type Artwork = Parts & {
  studio: Record<string, HTMLImageElement>
}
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

  const name = ["report", "write", "search", "wave", "nodes"][id]
  const pose = Math.round(Math.min(1, Math.max(0, angle / 0.13)) * 6)
  const image = art.studio[pose ? name + "-" + pose : name]
  plate(c, image, x, y, k * 105.6)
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
  r: number
) {
  plate(c, art.studio.sphere, x, y, r * 1.2)
}
