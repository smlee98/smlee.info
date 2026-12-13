import {
  block,
  blue,
  caption,
  check,
  clamp,
  crop,
  dot,
  ease,
  glow,
  gradient,
  ink,
  line,
  mix,
  muted,
  navy,
  orb,
  paper,
  reveal,
  rise,
  sky,
  solid,
  stroke,
  type,
  white,
  type Ctx,
} from "./draw"
import { scenes } from "./timeline.json"

const [, , , , , agent, identity] = scenes
export type Parts = { upper: HTMLImageElement; lower: HTMLImageElement }

function tool(c: Ctx, id: number) {
  if (id === 3) {
    for (let i = -2; i <= 2; i++)
      block(c, i * 17, 0, 10, [27, 54, 83, 46, 26][i + 2], 6, "white")
  } else if (id === 4) {
    line(c, -36, 0, 33, 32, white, 7)
    line(c, -36, 0, 33, -32, white, 7)
    dot(c, -36, 0, 15, white)
    dot(c, 33, -32, 15, white)
    dot(c, 33, 32, 15, white)
  } else if (id === 2) {
    const p = new Path2D()
    p.arc(-8, -8, 29, 0, Math.PI * 2)
    stroke(c, p, white, 10)
    line(c, 13, 13, 35, 36, white, 10)
  } else {
    for (let i = 0; i < 3; i++) {
      const size = [35, 56, 84][i]
      if (!id) block(c, -32 + i * 32, 42 - size / 2, 18, size, 9, white)
      else
        block(
          c,
          i === 2 ? -12 : 0,
          -26 + i * 26,
          i === 2 ? 52 : 76,
          13,
          7,
          white
        )
    }
  }
}

function medallion(
  c: Ctx,
  x: number,
  y: number,
  id: number,
  k: number,
  angle = 0
) {
  if (k <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  c.rotate(angle)
  const grad = gradient(
    c,
    -72,
    -88,
    65,
    85,
    "#bcf1ff",
    "#509eff",
    "#1f67fa",
    "#1634cd"
  )
  block(c, 0, 11, 172, 172, 51, "#112eaf")
  block(c, 0, 0, 172, 172, 51, grad)
  tool(c, id)
  c.restore()
}

function reel(c: Ctx, t: number, exit: number) {
  const labels = [
    "문서 분석",
    "보고서 생성",
    "문서 검색",
    "AI 회의록",
    "에이전트 구성",
  ]
  const n = [31.83, 32.68, 33.26, 33.84].reduce(
    (a, v) => a + ease(t, v - 0.14, v + 0.22),
    0
  )
  const begin = rise(t, 31, 31.58)
  c.save()
  c.globalAlpha = 1 - exit
  const x = mix(426, 446, begin)
  c.translate(-90 * exit, 0)
  caption(
    c,
    "2025   ·   문서 분석과 보고서 생성",
    861,
    begin * (1 - ease(t, 32.6, 32.93)),
    "#aacdff"
  )
  caption(c, "2026   ·   AI Agent", 861, ease(t, 32.68, 33.02), sky)
  for (let i = -2; i <= 6; i++) {
    const d = i - n,
      a = clamp(1 - Math.abs(d))
    const y = 540 + 245 * d - 855 * exit
    if (y < -160 || y > 1240) continue
    const id = (i + 5) % 5
    c.save()
    c.globalAlpha *= begin * (a * 0.92 + 0.08) * clamp(2.3 - Math.abs(d))
    crop(c, 0, 0, 1920, 801)
    const px = id === 4 ? 177 : 197
    type(
      c,
      labels[id],
      x + 169 + (1 - a) * 120,
      y,
      px,
      a > 0.45 ? white : sky,
      790,
      "left"
    )
    if (i !== 0 || n > 0)
      medallion(c, x, y, id, 0.76 + a * 0.24, (1 - a) * 0.13)
    c.restore()
  }
  c.restore()
  if (n === 0) {
    orb(c, x, 540, 81 * (1 - begin))
    medallion(c, x, 540, 0, begin, -0.23 * (1 - begin))
  }
}

// Two directed branches share the same input and output. Travel and shape
// both use u, so the pulses stay registered while the camera pulls back.
function route(u: number, sign: number, close: number): [number, number] {
  const arch = Math.sin(Math.PI * u) ** 3
  // Wrap each branch around its own lobe, with both inner ends at the seam.
  const theta = (sign < 0 ? u : 1 - u) * Math.PI * 1.55
  const hookX =
    960 + sign * (169 * Math.sin(theta) + 23 * (1 - Math.cos(theta)))
  const hookY = 540 + sign * 150 * (1 - Math.cos(theta))
  return [
    mix(960 + (u - 0.5) * 1130, hookX, close),
    mix(578 + sign * arch * 126, hookY, close),
  ]
}
export function agentScene(c: Ctx, t: number) {
  const [beyond, work] = agent.copy.split("\n")
  const [, , expand, flow, , end] = agent.beats
  const wide = ease(t, expand.startSec - 0.28, expand.startSec + 0.55)
  const close = ease(t, end.startSec, end.startSec + 0.82)
  const clear = ease(t, end.startSec, end.startSec + 0.46)
  solid(c, navy)
  c.save()
  c.globalAlpha = rise(t, 31, 31.65) * (1 - close)
  glow(c, 872 + 300 * Math.cos(t * 1.9), 590, 1140, "#102f7980")
  c.restore()
  if (wide < 1) reel(c, t, wide)
  if (!wide) return
  const camera = 1 + 1.03 * (1 - rise(t, 34.65, 36.42))
  const power = ease(t, flow.startSec - 0.32, 38.59)
  c.save()
  c.globalAlpha = wide
  c.translate(960, 578)
  c.scale(camera, camera)
  c.translate(-960, -578)
  c.save()
  c.globalAlpha *= 1 - close
  glow(c, 960, 577, 760, "#176dff5e")
  c.restore()
  const draw = rise(t, 34.46, 36.37)
  for (const sign of [-1, 1]) {
    const path = new Path2D()
    for (let i = 0; i <= 100; i++)
      path.lineTo(...route((i / 100) * draw, sign, close))
    const ribbon = gradient(
      c,
      370,
      470,
      1510,
      710,
      "#326bff",
      "#8ddaff",
      "#3a74fe"
    )
    c.save()
    c.globalAlpha *= 1 - ease(t, 40.76, 40.88)
    stroke(c, path, "#347cff1f", 50)
    stroke(c, path, "#448aff47", 27)
    stroke(c, path, ribbon, 11 + 90 * close)
    c.restore()
    const pass = ease(t, 36.38 + (sign + 1) * 0.13, 38.23 + (sign + 1) * 0.13)
    if (pass > 0 && pass < 1) {
      for (let i = 24; i >= 0; i--) {
        const u = clamp(pass - i * 0.007)
        const [x, y] = route(u, sign, close)
        const k = (24 - i) / 24
        dot(c, x, y, 17 * k, "#d2f3ff")
        if (!i) {
          glow(c, x, y, 105, "#67c6ffec")
          orb(c, x, y, 23, false)
        }
      }
    }
    const [x, y] = route(0.5, sign, close)
    const ping = Math.sin(
      Math.PI * ease(t, 37.02 + 0.13 * (sign + 1), 37.74 + 0.13 * (sign + 1))
    )
    medallion(
      c,
      x,
      y,
      sign === -1 ? 3 : 1,
      (1 - clear) * (0.91 + ping * 0.23) * rise(t, 34.74 + 0.13 * sign, 35.76),
      sign * (0.085 + 0.55 * close)
    )
  }
  const [sx, sy] = route(0, 1, close),
    [ex, ey] = route(1, 1, close)
  const finish = rise(t, 35.22, 36.32) * (1 - close)
  const pulse = Math.sin(Math.PI * power)
  c.save()
  c.globalAlpha *= 1 - clear
  for (let j = 2; j >= 0; j--) {
    const r = (117 + j * 26) * (1 - close)
    if (j) dot(c, sx, sy, r, "#488eff27")
    else {
      orb(c, sx, sy, r)
      orb(c, sx, sy, r * 0.53, false)
      orb(c, sx, sy, r * 0.28)
    }
  }
  glow(c, ex, ey, 340 * finish, "#2579f39a")
  orb(c, ex, ey, (117 + 25 * pulse) * finish, false)
  orb(c, ex, ey, (117 + 25 * pulse) * finish * rise(t, 37.93, 38.46))
  check(c, ex, ey, 48, rise(t, 38.03, 38.78), white)
  c.restore()
  c.restore()
  c.save()
  c.globalAlpha = 1 - clear
  reveal(c, beyond, 933, 201, 121, white, rise(t, 34.94, 35.61), 760, "right")
  reveal(c, work, 979, 201, 121, sky, rise(t, 35.38, 36.07), 760, "left")
  for (const [i, s] of ["목적", "도구 구성", "결과"].entries())
    reveal(
      c,
      s,
      395 + 565 * i,
      831,
      55,
      white,
      rise(t, 35.37 + i * 0.18, 36.14 + i * 0.18),
      680
    )
  caption(
    c,
    "2026   ·   AI Agent   /   비주얼 에이전트 빌더 프론트엔드",
    952,
    rise(t, 36.83, 37.67),
    "#adceff"
  )
  c.restore()
}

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
