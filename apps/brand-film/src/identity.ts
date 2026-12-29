import {
  blue,
  crop,
  dot,
  ease,
  glow,
  ink,
  mix,
  muted,
  navy,
  paper,
  reveal,
  rise,
  solid,
  type Ctx,
} from "./draw"
import { scenes } from "./timeline.json"

const identity = scenes[6]
export type Parts = { upper: HTMLImageElement; lower: HTMLImageElement }

export function signature(c: Ctx, t: number, parts: Parts) {
  const [first, last] = identity.copy.split("\n")
  const wipe = ease(t, 40.87, 41.62)
  const join = rise(t, 40.72, 42.43)
  const small = ease(t, 42.24, 43.16)
  const lock = ease(t, 45.88, 46.88)
  const x = mix(960, 574, lock),
    y = mix(mix(540, 309, small), 540, lock)
  const size = mix(mix(849, 286, small), 555, lock)
  if (wipe < 1) {
    if (t >= 41) solid(c, navy)
    dot(c, 960, 540, 1130 * wipe, paper)
  } else solid(c, paper)
  c.save()
  c.globalAlpha = wipe
  glow(c, 960, 365, 972, "#ffffffee")
  c.restore()
  for (const dir of [1, -1]) {
    const k = 1 - join
    c.save()
    c.translate(x - dir * 16 * k, y + dir * 18 * k)
    c.rotate(-0.09 * k)
    c.globalAlpha = rise(t, 40.745, 40.99)
    c.drawImage(
      dir === 1 ? parts.lower : parts.upper,
      -size / 2,
      -size / 2,
      size,
      size
    )
    c.restore()
  }
  const clear = ease(t, 45.55, 45.99)
  if (clear < 1) {
    c.save()
    crop(c, 0, 470, 1920, 353 * (1 - clear))
    reveal(c, first, 960, 567 - clear * 120, 110, ink, rise(t, 42.71, 43.25))
    reveal(
      c,
      last,
      960,
      709 - clear * 120,
      123,
      blue,
      rise(t, 42.99, 43.48),
      800
    )
    c.restore()
  }
  reveal(c, "이승민", 848, 421, 152, ink, rise(t, 46.33, 46.78), 810, "left")
  reveal(
    c,
    "Frontend Engineer",
    852,
    579,
    74,
    muted,
    rise(t, 46.42, 46.89),
    640,
    "left"
  )
  reveal(c, "smlee.info", 854, 698, 61, blue, rise(t, 46.52, 47), 680, "left")
}
