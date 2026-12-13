import { Easing } from "remotion"

export type Ctx = CanvasRenderingContext2D
export type Paint = string | CanvasGradient
export const paper = "#f5f7fa",
  ice = "#eaf4ff",
  ink = "#191f28",
  blue = "#2579f3",
  sky = "#6cb6ff",
  navy = "#0b1427",
  white = "#f5f8ff",
  muted = "#4e5968"
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (t: number) => Math.max(0, Math.min(1, t))
const move = Easing.bezier(0.65, 0, 0.35, 1)
const enter = Easing.bezier(0.22, 1, 0.36, 1)
export const ease = (t: number, a: number, b: number) =>
  move(clamp((t - a) / (b - a)))
export const rise = (t: number, a: number, b: number) =>
  enter(clamp((t - a) / (b - a)))

export function gradient(
  c: Ctx,
  x: number,
  y: number,
  X: number,
  Y: number,
  ...colors: string[]
) {
  const g = c.createLinearGradient(x, y, X, Y)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
export function glow(c: Ctx, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + "00")
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
export function solid(c: Ctx, color: Paint) {
  c.fillStyle = color
  c.fillRect(0, 0, 1920, 1080)
}
export function block(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: Paint
) {
  if (w <= 0 || h <= 0) return
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x - w / 2, y - h / 2, w, h, r)
  c.fill()
}
export function dot(c: Ctx, x: number, y: number, r: number, color: Paint) {
  if (r <= 0) return
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
}
export function orb(c: Ctx, x: number, y: number, r: number, lit = true) {
  if (r <= 0) return
  const g = c.createRadialGradient(
    x - 0.4 * r,
    y - 0.59 * r,
    0.05 * r,
    x - 0.18 * r,
    y - 0.27 * r,
    r * 1.34
  )
  const stops = lit
    ? ["#d5f2ff", "#69beff", "#2f87ff", "#124be4", "#699dff"]
    : ["#ffffff", "#f9fcff", "#deefff", "#a8c9f8", "#e7f7ff"]
  stops.forEach((v, i) => g.addColorStop([0, 0.26, 0.56, 0.87, 1][i], v))
  dot(c, x, y, r, g)
}
export function stroke(c: Ctx, path: Path2D, color: Paint, width: number) {
  if (width <= 0) return
  c.save()
  c.strokeStyle = color
  c.lineWidth = width
  c.lineCap = "round"
  c.lineJoin = "round"
  c.stroke(path)
  c.restore()
}
export function line(
  c: Ctx,
  x: number,
  y: number,
  X: number,
  Y: number,
  color: Paint,
  w: number
) {
  const p = new Path2D()
  p.moveTo(x, y)
  p.lineTo(X, Y)
  stroke(c, p, color, w)
}
export function crop(c: Ctx, x: number, y: number, w: number, h: number) {
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
}
export function type(
  c: Ctx,
  value: string,
  x: number,
  y: number,
  px: number,
  color: Paint,
  weight = 740,
  align: CanvasTextAlign = "center",
  spacing = -0.054
) {
  c.font = weight + " " + px + "px Film"
  c.letterSpacing = spacing * px + "px"
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = "middle"
  c.fillText(value, x, y + px * 0.018)
}
export function reveal(
  c: Ctx,
  value: string,
  x: number,
  y: number,
  px: number,
  color: Paint,
  p: number,
  weight = 740,
  align: CanvasTextAlign = "center"
) {
  if (p <= 0) return
  c.save()
  crop(c, -500, y - px * 0.62, 2920, px * 1.24)
  type(c, value, x, y + px * (1 - p) * 1.17, px, color, weight, align)
  c.restore()
}
export function caption(
  c: Ctx,
  s: string,
  y: number,
  p: number,
  color: Paint = muted
) {
  c.save()
  c.globalAlpha *= clamp(p)
  type(c, s, 960, y + 18 * (1 - p), 53, color, 580, "center", -0.031)
  c.restore()
}
export function check(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  t: number,
  color: Paint
) {
  const p = new Path2D()
  p.moveTo(x - r, y)
  p.lineTo(x - r * 0.24, y + r * 0.7)
  p.lineTo(x + r, y - r * 0.72)
  if (t <= 0) return
  c.save()
  c.setLineDash([r * 3 * t, 10000])
  stroke(c, p, color, r * 0.33)
  c.restore()
}
