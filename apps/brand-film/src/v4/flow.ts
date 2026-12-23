import { clamp, gradient, mix, stroke, type Ctx } from "../draw"

export type Point = [number, number]
export const smooth = (u: number) => u * u * (3 - 2 * u)

// Sample the same curve for the artwork and the light. Index by distance,
// not the cubic parameter: velocity stays constant through the bends.
export function connector(
  c: Ctx,
  curve: (u: number) => Point,
  draw: number,
  width: number,
  pass: number,
  fold = 0
) {
  if (draw <= 0) return
  const points: Point[] = [curve(0)]
  const lengths = [0]
  for (let i = 1; i <= 144; i++) {
    const p = curve(i / 144),
      [x, y] = points[i - 1]
    points.push(p)
    lengths.push(lengths[i - 1] + Math.hypot(p[0] - x, p[1] - y))
  }
  const length = lengths[144]
  function at(u: number): Point {
    const d = clamp(u) * length
    let i = 1
    while (i < 144 && lengths[i] < d) i++
    const q = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1)
    return [
      mix(points[i - 1][0], points[i][0], q),
      mix(points[i - 1][1], points[i][1], q),
    ]
  }
  function segment(a: number, b: number) {
    const path = new Path2D()
    path.moveTo(...at(a))
    for (let i = 1; i < 144; i++)
      if (lengths[i] > length * a && lengths[i] < length * b)
        path.lineTo(...points[i])
    path.lineTo(...at(b))
    return path
  }
  const base = segment(0, draw)
  stroke(
    c,
    base,
    gradient(c, 455, 440, 1480, 710, "#427add", "#88c5ff", "#3677f3"),
    width
  )
  if (pass > 0) {
    c.save()
    c.globalAlpha *= 1 - fold
    stroke(c, segment(0, Math.min(draw, pass)), "#9dd7ff", width)
    if (pass < 1) {
      const start = Math.max(0, pass - 235 / length)
      const trail = gradient(
        c,
        ...at(start),
        ...at(pass),
        "#97d7ff00",
        "#a9dfff",
        "#fff"
      )
      c.shadowColor = "#53afffcc"
      c.shadowBlur = 16
      stroke(c, segment(start, pass), trail, width + 7)
    }
    c.restore()
  }
}
