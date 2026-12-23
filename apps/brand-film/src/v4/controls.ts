import {
  block,
  blue,
  clamp,
  dot,
  ease,
  gradient,
  mix,
  rise,
  stroke,
  type Ctx,
} from "../draw"
import { check, glyph, plate, type Artwork } from "./art"

// The Cycles frame is 4.8 units wide around a 4-unit control.
const studioPadding = 1.2

const views = [
  "M3 5.5H5M9.2 5.5H21M3 12H5M9.2 12H21M3 18.5H5M9.2 18.5H21",
  "M4.8 3.5H8Q9.5 3.5 9.5 5V8Q9.5 9.5 8 9.5H5Q3.5 9.5 3.5 8V5Q3.5 3.5 4.8 3.5ZM16 3.5H19Q20.5 3.5 20.5 5V8Q20.5 9.5 19 9.5H16Q14.5 9.5 14.5 8V5Q14.5 3.5 16 3.5ZM5 14.5H8Q9.5 14.5 9.5 16V19Q9.5 20.5 8 20.5H5Q3.5 20.5 3.5 19V16Q3.5 14.5 5 14.5ZM16 14.5H19Q20.5 14.5 20.5 16V19Q20.5 20.5 19 20.5H16Q14.5 20.5 14.5 19V16Q14.5 14.5 16 14.5Z",
  "M4 18V11M12 18V4M20 18V8",
]

function raised(c: Ctx, draw: () => void) {
  c.save()
  c.shadowColor = "#17489833"
  c.shadowBlur = 15 * c.getTransform().a
  c.shadowOffsetY = 6 * c.getTransform().a
  draw()
  c.restore()
}

// Apply depth to the assembled control as a group, never to its individual
// pieces: the rail must stay fully occluded beneath the thumb.
let buffer: Ctx | undefined
function controlLayer() {
  if (!buffer) {
    const canvas = document.createElement("canvas")
    canvas.width = 720
    canvas.height = 360
    buffer = canvas.getContext("2d")!
    buffer.setTransform(2, 0, 0, 2, 360, 180)
  }
  buffer.clearRect(-180, -90, 360, 180)
  return buffer
}

function control(c: Ctx, kind: string, value: number, art: Artwork) {
  const studio = art.studio
  const fill = gradient(c, -62, -46, 59, 49, "#68bdff", "#2482fc", "#205bea")
  if (kind === "toggle") {
    if (studio) {
      plate(
        c,
        studio[`switch${Math.round(10 * clamp(value))}`],
        0,
        0,
        86 * studioPadding
      )
      return
    }
    block(c, 0, 0, 172, 98, 49, "#a0bcdc")
    c.save()
    c.globalAlpha *= value
    block(c, 0, 0, 172, 98, 49, fill)
    c.restore()
    raised(c, () => dot(c, 74 * value - 37, 0, 40, "white"))
  } else if (kind === "slider") {
    block(c, 0, 0, 286, 20, 10, "#bcd6f4")
    const w = 266 * value
    block(c, -133 + w / 2, 0, w + 20, 20, 10, blue)
    if (studio) plate(c, studio.handle, w - 133, 0, 29 * studioPadding)
    else raised(c, () => dot(c, w - 133, 0, 29, "white"))
  } else if (kind === "check") {
    if (studio) {
      if (value < 1) plate(c, studio.ivory, 0, 0, 45 * studioPadding)
      c.save()
      c.globalAlpha *= value
      plate(c, studio.check, 0, 0, 45 * studioPadding)
      c.restore()
      return
    }
    if (value < 1) plate(c, art.ivory, 0, 0, 45, 0.14)
    c.save()
    c.globalAlpha *= value
    plate(c, art.tile, 0, 0, 45, 0.14)
    check(c, 0, 0, 21, value)
    c.restore()
  } else if (kind === "radio") {
    raised(c, () => dot(c, 0, 0, 46, "#fff"))
    dot(c, 0, 0, 33, "#d8e6f6")
    dot(c, 0, 0, 24 * value, fill)
  } else {
    const arc = new Path2D()
    arc.arc(0, 0, 38, 0, Math.PI * 2)
    stroke(c, arc, "#c5d9f3", 16)
    const part = new Path2D()
    part.arc(0, 0, 38, -Math.PI / 2, (2 * value - 0.5) * Math.PI)
    stroke(c, part, fill, 16)
  }
}

// Offset lanes are laid out by hand. The two side checks and the selected
// segment begin on the same centres and sizes as the three processed tasks.
const lanes = [
  [
    "slider",
    "toggle",
    "radio",
    "slider",
    "progress",
    "toggle",
    "check",
    "slider",
    "radio",
    "toggle",
    "slider",
  ],
  [
    "slider",
    "radio",
    "toggle",
    "check",
    "check",
    "toggle",
    "progress",
    "slider",
  ],
  [
    "check",
    "slider",
    "toggle",
    "progress",
    "slider",
    "radio",
    "toggle",
    "slider",
    "check",
    "radio",
    "slider",
  ],
]
const stops = [
  [-1340, -1070, -875, -634, -392, -190, 8, 247, 490, 680, 960],
  [-979, -748, -551, -322, 322, 551, 748, 979],
  [-920, -701, -439, -246, -6, 236, 430, 700, 940, 1090, 1320],
]
export function controls(
  c: Ctx,
  t: number,
  art: Artwork,
  build: number,
  spread: number,
  focus: number
) {
  for (const [row, items] of lanes.entries()) {
    const dir = row - 1
    for (const [i, kind] of items.entries()) {
      const pos = stops[row][i]
      const anchor = !dir && kind === "check"
      const offset = Math.abs(pos) * 0.00036 + Math.abs(dir) * 0.13
      const enter = anchor ? 1 : rise(t, 11 + offset, 11.74 + offset)
      if (!enter) continue
      const x = 960 + pos - dir * ((t - 11) * 65 + spread * 115)
      const y = 586 + dir * (96 + 41 * enter)
      const depth = clamp(1.26 - Math.abs(x - 960) / 1060)
      const k = enter * (dir ? 0.83 : 1) * (1 - 0.13 * focus)
      const a = ease(
        t,
        12.42 + pos * 0.00042 + row * 0.07,
        12.73 + pos * 0.00042 + row * 0.07
      )
      const b = ease(t, 14.35 - pos * 0.00039, 14.67 - pos * 0.00039)
      const toggle =
        (i + row) % 3 === 0 ? 1 - a : (i + row) % 3 === 1 ? a : 1 - b
      const value =
        kind === "slider" || kind === "progress"
          ? 0.25 + 0.52 * a - 0.23 * b
          : kind === "check" && anchor
            ? 1
            : toggle
      c.save()
      c.translate(x, y)
      c.scale(k, k)
      c.globalAlpha =
        enter *
        (1 - ease(t, 15.81, 16.2)) *
        mix(1, (dir ? 0.69 : 1) * depth, build)
      const layer = controlLayer()
      control(layer, kind, value, art)
      c.drawImage(layer.canvas, -180, -90, 360, 180)
      c.restore()
    }
  }
  const selected =
    1 - ease(t, 11.28, 11.63) + ease(t, 11.95, 12.38) + ease(t, 13.98, 14.38)
  const dx = (selected - 1) * 120 * build * (1 - focus)
  const studio = art.studio
  c.save()
  c.translate(960, mix(586, 540, focus))
  c.save()
  c.globalAlpha = build * (1 - focus)
  if (studio) plate(c, studio.socket, 0, 0, 191 * studioPadding)
  else raised(c, () => block(c, 0, 0, 382, 120, 42, "#fff"))
  c.restore()
  const w = mix(108, 2180, focus)
  const h = mix(mix(108, 98, build), 13, focus)
  if (build < 1) {
    c.save()
    c.globalAlpha = 1 - ease(build, 0.25, 0.8)
    if (studio) {
      const tick = 1 - ease(t, 11.08, 11.25)
      plate(c, studio.blank, dx, 0, 54 * studioPadding)
      c.globalAlpha *= tick
      plate(c, studio.check, dx, 0, 54 * studioPadding)
    } else plate(c, art.tile, dx, 0, 54, 0.14)
    c.restore()
  }
  c.save()
  c.globalAlpha = build
  // Use the physical key while it is a button, then dissolve it into
  // the graphic line rather than stretching its bevel and reflections.
  const line = studio ? ease(focus, 0, 0.12) : 1
  if (studio && line < 1) {
    c.save()
    c.globalAlpha *= 1 - line
    plate(c, studio.key, dx, 0, 54 * studioPadding)
    c.restore()
  }
  if (line > 0) {
    c.globalAlpha *= line
    block(
      c,
      dx,
      0,
      w,
      h,
      mix(30, 7, focus),
      gradient(c, dx - 54, -54, dx + 48, 56, "#68bdff", "#2984fc", "#185ae9")
    )
  }
  c.restore()
  c.save()
  c.globalAlpha = 1 - ease(t, 11.08, 11.25)
  if (!studio) check(c, 0, 0, 25.38)
  c.restore()
  c.globalAlpha = rise(t, 11.2, 11.53) * (1 - ease(t, 15.8, 16.09))
  for (const [i, path] of views.entries()) {
    const x = (i - 1) * 120
    glyph(c, path, x, 0, 55, "#7695c5", i === 2 ? 3.4 : 2.1)
    c.save()
    c.beginPath()
    c.roundRect(dx - w / 2, -h / 2, w, h, 30)
    c.clip()
    glyph(c, path, x, 0, 55, "white", i === 2 ? 3.4 : 2.1)
    c.restore()
  }
  c.restore()
}
