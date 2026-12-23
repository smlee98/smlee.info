import {
  caption,
  clamp,
  dot,
  ease,
  glow,
  gradient,
  mix,
  navy,
  reveal,
  rise,
  sky,
  solid,
  stroke,
  type,
  white,
  type Ctx,
} from "../draw"
import { scenes } from "../timeline.json"
import { check, orbPlate, plate, tool, traced, type Artwork } from "./art"
import { connector, smooth } from "./flow"

const [, , , , , agent] = scenes

function reel(c: Ctx, t: number, exit: number, art: Artwork) {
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
    begin * (1 - ease(t, 32.51, 32.71)),
    "#aacdff"
  )
  caption(c, "2026   ·   AI Agent", 861, rise(t, 32.72, 32.99), sky)
  for (let i = -2; i <= 6; i++) {
    const d = i - n,
      a = clamp(1 - Math.abs(d))
    const y = 540 + 245 * d - 855 * exit
    if (y < -160 || y > 1240) continue
    const id = (i + 5) % 5
    c.save()
    c.globalAlpha *= begin * (a * 0.92 + 0.08) * clamp(2.3 - Math.abs(d))
    const shade = c.createLinearGradient(0, 0, 0, 800)
    const tone = a > 0.45 ? white : sky
    shade.addColorStop(0, tone + "00")
    shade.addColorStop(0.32, tone)
    shade.addColorStop(0.8, tone)
    shade.addColorStop(1, tone + "00")
    c.globalAlpha *= 1 - ease(y, 702, 814)
    const px = id === 4 ? 177 : 197
    type(c, labels[id], x + 169 + (1 - a) * 120, y, px, shade, 790, "left")
    if (i !== 0 || n > 0)
      tool(c, art, x, y, id, 0.76 + a * 0.24, (1 - a) * 0.13)
    c.restore()
  }
  c.restore()
  if (n === 0) {
    orbPlate(c, art, x, 540, 81 * (1 - begin))
    tool(c, art, x, 540, 0, begin, -0.23 * (1 - begin))
  }
}

// Two directed branches share the same input and output. Travel and shape
// both use u, so the pulses stay registered while the camera pulls back.
// Project the original studio.tsx petal spine through mark.tsx's orthographic
// camera. Matching the camera roll AND the two plate offsets is important:
// a circular approximation leaves a second, ghosted tip on the hand-off.
function rotate(x: number, y: number, a: number) {
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
}
function route(
  u: number,
  sign: number,
  close: number,
  join: number
): [number, number] {
  const arch = smooth(2 * Math.min(u, 1 - u))
  const x0 = 395 + 1130 * u,
    y0 = 578 + sign * arch * 126
  if (!close) return [x0, y0]
  const f = sign < 0 ? 1 - u : u
  const angle = (0.143 + 1.386 * f) * Math.PI
  const [px, py] = rotate(
    1.12 * Math.cos(angle),
    0.72 + 0.9 * Math.sin(angle),
    -0.15
  )
  const [rx, ry] = rotate(-sign * px, -sign * (py + 0.32), 0.18)
  const [z, x] = rotate(0.22 * Math.sin(f * Math.PI * 1.48), rx, -0.38)
  const [y] = rotate(ry, z, 0.28)
  const size = 849 / (2 * 2.74)
  const [dx, dy] = rotate((x + 0.03) * size, -(y + 0.024) * size, -0.063 * join)
  return [
    mix(x0, 960 - sign * 16 * join + dx, close),
    mix(y0, 540 + sign * 18 * join + dy, close),
  ]
}
// Use the original alpha masks for the last flat frames. The plate offsets
// and rotations match signature() so no flat cap remains outside the 3D mark.
function silhouette(
  c: Ctx,
  art: Artwork,
  join: number,
  close: number,
  matte: number,
  opacity: number
) {
  if (!matte || opacity <= 0) return
  const mask = document.createElement("canvas")
  mask.width = mask.height = 960
  const m = mask.getContext("2d")!
  for (const dir of [1, -1]) {
    m.save()
    m.translate(480 - dir * 16 * join, 480 + dir * 18 * join)
    m.rotate(-0.09 * join)
    m.drawImage(dir === 1 ? art.lower : art.upper, -424.5, -424.5, 849, 849)
    m.restore()
  }
  if (matte < 1) {
    // Interpolate coverage, then recover one contour. Simply cross-fading
    // these two different outlines would leave double edges for five frames.
    const field = document.createElement("canvas")
    field.width = field.height = 960
    const f = field.getContext("2d")!
    f.globalAlpha = matte
    f.drawImage(mask, 0, 0)
    f.globalAlpha = 1 - matte
    f.globalCompositeOperation = "lighter"
    f.translate(-480, -60)
    for (const sign of [-1, 1]) {
      connector(f, (u) => route(u, sign, close, join), 1, 7 + 120 * close, 0)
    }
    m.clearRect(0, 0, 960, 960)
    m.filter = "blur(19px)"
    m.drawImage(field, 0, 0)
    m.filter = "none"
    const pixels = m.getImageData(0, 0, 960, 960)
    for (let i = 3; i < pixels.data.length; i += 4) {
      pixels.data[i] = (pixels.data[i] - 121) * 25 + 128
    }
    m.putImageData(pixels, 0, 0)
  }
  m.globalCompositeOperation = "source-in"
  m.fillStyle = gradient(m, 280, 235, 688, 724, "#619cfb", "#83c3ff", "#5599f6")
  m.fillRect(0, 0, 960, 960)
  c.save()
  c.globalAlpha *= opacity
  c.drawImage(mask, 480, 60)
  c.restore()
}

export function agentScene(c: Ctx, t: number, art: Artwork) {
  const [beyond, work] = agent.copy.split("\n")
  const [, , expand, , , end] = agent.beats
  const wide = ease(t, expand.startSec - 0.28, expand.startSec + 0.55)
  const close = ease(t, end.startSec, end.startSec + 0.676)
  const join = 1 - rise(t, 40.72, 42.43)
  const clear = ease(t, end.startSec, end.startSec + 0.46)
  solid(c, navy)
  c.save()
  c.globalAlpha = rise(t, 31, 31.65) * (1 - close)
  glow(c, 872 + 300 * Math.cos(t * 1.9), 590, 1140, "#102f7980")
  c.restore()
  if (wide < 1) reel(c, t, wide, art)
  if (!wide) return
  const camera = 1 + 0.8 * (1 - rise(t, 34.53, 36.42))
  c.save()
  c.globalAlpha = wide
  c.translate(960, 578)
  c.scale(camera, camera)
  c.translate(-960, -578)
  c.save()
  c.globalAlpha *= 1 - close
  glow(c, 960, 577, 760, "#176dff5e")
  c.restore()
  const matte = ease(t, 40.58, 40.725)
  const draw = rise(t, 34.61, 36.37)
  for (const sign of [-1, 1]) {
    const branch = (u: number) => route(u, sign, close, join)
    const pass = (t - 36.34 - (sign + 1) * 0.15) / 1.84
    if (!matte) connector(c, branch, draw, 7 + 120 * close, clamp(pass), close)
    const [x, y] = branch(0.5)
    const ping = Math.sin(Math.PI * ease(pass, 0.4, 0.6))
    tool(
      c,
      art,
      x,
      y,
      sign < 0 ? 3 : 1,
      (1 - ease(t, 40, 40.34)) *
        (0.92 + 0.048 * ping) *
        rise(t, 34.74 + 0.075 * sign, 35.76),
      sign * (0.103 + 0.28 * close)
    )
  }
  silhouette(c, art, join, close, matte, 1 - ease(t, 40.78, 40.9))
  const finish = rise(t, 35.22, 36.32) * (1 - close)
  const pulse = ease(t, 36.24, 36.99)
  const charge = ease(t, 38.03, 38.39)
  const hit = Math.sin(Math.PI * ease(t, 38.04, 38.58))
  c.save()
  c.globalAlpha *= 1 - clear
  const [sx, sy] = route(0, 1, close, join),
    [ex, ey] = route(1, 1, close, join)
  const r = 118 * (1 - close)
  if (pulse > 0 && pulse < 1) {
    const ring = new Path2D()
    ring.arc(sx, sy, r + 64 * pulse, 0, Math.PI * 2)
    c.save()
    c.globalAlpha *= (1 - pulse) * 0.65
    stroke(c, ring, sky, 5)
    c.restore()
  }
  plate(
    c,
    art.target,
    sx,
    sy,
    (art.studio ? 1.2 : 1) *
      r *
      rise(t, 34.52, 34.99) *
      (1 + 0.04 * Math.sin(Math.PI * pulse)),
    art.studio ? 0 : 0.23
  )
  const radius = 118 * finish * (1 + 0.05 * hit)
  if (charge < 1) {
    if (art.studio) plate(c, art.studio.pending, ex, ey, radius * 1.2)
    else {
      plate(c, art.porcelain, ex, ey, radius, 0.2)
      c.save()
      c.globalAlpha *= 1 - charge
      for (const i of [-1, 0, 1]) {
        dot(
          c,
          ex + i * radius * 0.304,
          ey + radius * 0.014,
          radius * 0.082,
          "#ffffffbd"
        )
        dot(
          c,
          ex + i * radius * 0.304,
          ey - radius * 0.009,
          radius * 0.082,
          "#739cd6"
        )
      }
      c.restore()
    }
  }
  c.save()
  c.globalAlpha *= charge
  const mark = ease(t, 38.24, 38.59)
  if (!art.studio || mark < 1) orbPlate(c, art, ex, ey, radius, 0.18)
  if (art.studio) traced(c, art.studio.done, ex, ey, radius, mark)
  else check(c, ex, ey, radius * 0.465, mark)
  c.restore()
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
