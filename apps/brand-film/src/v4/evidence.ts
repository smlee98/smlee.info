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

const layouts = [
  [75, 116, 85, 122, 91],
  [83, 120, 102, 110, 63],
  [65, 96, 120, 102, 120],
  [77, 121, 88, 106, 73],
  [70, 103, 118, 93, 110],
  [87, 122, 109, 75, 101],
  [80, 111, 83, 120, 67],
]

export function page(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  angle: number,
  id: number,
  lit: number,
  pick: number,
  ping: number
) {
  if (!k) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(k, k)
  // Both edges share the rounded diagonal. The folded corner casts into
  // the sheet, not beyond its silhouette.
  const sheet = new Path2D(
    "M-61 -124 H25 Q34 -124 41 -117 L87 -71 Q94 -64 94 -54 V91 Q94 124 61 124 H-61 Q-94 124 -94 91 V-91 Q-94 -124 -61 -124Z"
  )
  c.save()
  c.clip(sheet)
  c.fillStyle = gradient(
    c,
    -61,
    -105,
    97,
    147,
    "#fff",
    "#edf6ff",
    "#b0d2ff",
    "#80adf3"
  )
  c.fill(sheet)
  c.save()
  c.shadowColor = "#184eaa52"
  c.shadowBlur = 12
  c.shadowOffsetY = 6
  c.fillStyle = gradient(c, 37, -67, 70, -103, "#5299f2", "#a0d2ff", "#ebfaff")
  c.fill(
    new Path2D(
      "M24 -124C36 -121 33 -113 33 -96V-84Q33 -63 54 -63H74Q90 -63 94 -53V-124Z"
    )
  )
  c.restore()
  const [title, ...lengths] = layouts[id]
  block(c, -64 + title / 2, -74, title, 16, 7, "#3478dc")
  for (const [j, w] of lengths.entries()) {
    const Y = -31 + j * 25 + (j > 1 ? 15 : 0)
    block(c, -64 + w / 2, Y, w, 10, 5, "#85abe2")
  }
  c.save()
  c.globalAlpha *= lit
  block(c, -64 + lengths[2] / 2, 34, lengths[2], 10, 5, blue)
  c.restore()
  if (pick > 0) {
    c.save()
    c.globalAlpha *= pick
    block(c, 0, 34, 153, 34, 10, "#94c7ff")
    block(c, -64 + lengths[2] / 2, 34, lengths[2], 11, 5.5, "#155de0")
    dot(c, 68, 34, 10 + 3 * ping, "white")
    dot(c, 68, 34, 6 + 2 * ping, blue)
    c.restore()
  }
  c.restore()
  stroke(
    c,
    sheet,
    gradient(c, -72, -125, 92, 120, "#ffffffb0", "#9bcaff44"),
    1.5
  )
  c.restore()
}

// An open quotation leads into the selected sentence. Its negative space
// is intentional: a single silhouette still reads at mobile playback size.
function quotation(c: Ctx, x: number, y: number) {
  c.save()
  c.translate(x, y)
  c.fillStyle = "white"
  const path = new Path2D(
    "M26 1Q31 -1 32 4L33 8Q34 11 30 13Q17 19 16 28C38 25 40 57 17 57C-7 57 -6 14 26 1Z"
  )
  c.fill(path)
  c.translate(41, 0)
  c.fill(path)
  c.restore()
}

export function response(
  c: Ctx,
  x: number,
  y: number,
  t: number,
  close: number
) {
  const appear = rise(t, 21.96, 22.4)
  if (!appear || close === 1) return
  const vanish = ease(close, 0, 0.69)
  c.save()
  c.translate(x, y)
  c.scale(
    mix(0.66 + 0.34 * appear, 0.19, close),
    mix(0.8 + 0.2 * appear, 0.29, close)
  )
  c.globalAlpha *= appear
  const shape = new Path2D(
    "M-122 -145 H122 C188 -145 220 -112 220 -48 V28 C220 94 188 125 122 125 H-84 C-103 125 -115 129 -132 141 C-154 156 -178 164 -202 162 Q-213 161 -206 152 C-191 134 -186 121 -185 110 C-209 93 -220 66 -220 26 V-48 C-220 -112 -187 -145 -122 -145Z"
  )
  c.fillStyle = gradient(
    c,
    -115,
    -155,
    71,
    162,
    "#88d3ff",
    "#419bff",
    "#2374f9",
    "#1649d9"
  )
  c.fill(shape)
  stroke(
    c,
    shape,
    gradient(c, 0, -156, 0, 137, "#daf6ff9c", "#b8ddff17", "#739aff85"),
    2.5
  )
  c.globalAlpha *= 1 - vanish
  c.save()
  c.globalAlpha *= rise(t, 22.36, 22.66)
  quotation(c, -161, -105)
  c.restore()
  for (const [i, w] of [211, 292, 234, 143].entries()) {
    const a =
      i === 1
        ? ease(t, 22.39, 22.44)
        : rise(t, 22.39 + 0.117 * i, 22.79 + 0.117 * i)
    const left = i === 0 ? -56 : -155
    const Y = [-76, -11, 41, 83][i]
    if (i === 1) {
      c.save()
      c.globalAlpha *= a
      block(c, 0, Y, 344, 48, 14, "#f3faff")
      block(c, -9, Y, 292, 17, 8, "#2163df")
      c.restore()
      continue
    }
    block(c, left + (w * a) / 2, Y, w * a, 14, 7, "#e2f4ff")
  }
  c.restore()
}

export function excerpt(c: Ctx, t: number, fromX: number, fromY: number) {
  const f = ease(t, 21.24, 22.435)
  if (!f || f === 1) return
  c.save()
  c.globalAlpha *= clamp(12 * f) * (1 - ease(t, 22.39, 22.44))
  c.translate(
    mix(fromX, 1360, f),
    mix(fromY, 571, f) - 87 * Math.sin(Math.PI * f) ** 2
  )
  c.rotate(-0.06 * Math.sin(Math.PI * 2 * f))
  block(c, 0, 0, mix(170, 344, f), mix(37, 48, f), 13, "#f3faff")
  block(c, -9, 0, mix(120, 292, f), mix(12, 17, f), 8, "#2163df")
  c.restore()
}
