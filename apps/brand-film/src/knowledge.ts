import {
  block,
  blue,
  caption,
  clamp,
  dot,
  ease,
  glow,
  gradient,
  line,
  mix,
  navy,
  orb,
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

const [, , , rag, question] = scenes
const [find, verify] = rag.copy.split("\n")

function page(
  c: Ctx,
  x: number,
  y: number,
  size: number,
  lean: number,
  lit: number,
  pick: number
) {
  c.save()
  c.translate(x, y)
  c.rotate(lean)
  c.scale(size, size)
  const shape = new Path2D(
    "M-78 -124 H33 L94 -63 V100 Q94 124 70 124 H-70 Q-94 124 -94 100 V-104 Q-94 -124 -78 -124"
  )
  c.fillStyle = gradient(c, -88, -105, 94, 100, "#ffffff", "#daedff", "#81baff")
  c.fill(shape)
  c.fillStyle = gradient(c, 33, -124, 94, -63, "#2c73ee", "#77c5ff")
  c.fill(new Path2D("M33 -124 L94 -63 H52 Q33 -63 33 -82 Z"))
  for (let i = 0; i < 4; i++) {
    const chosen = i === 1 || i === 2
    const w = i === 3 ? 72 : 126
    block(c, -63 + w / 2, -32 + i * 34, w, 14, 8, "#6595db")
    if (chosen)
      block(c, -63 + (w * lit) / 2, -32 + i * 34, w * lit, 14, 8, blue)
  }
  if (pick > 0) {
    c.globalAlpha *= pick
    for (let j = 0; j < 2; j++) block(c, 0, 2 + 34 * j, 148, 26, 9, blue)
  }
  c.restore()
}

// The search ray and the evidence line are two states of the same axis.
export function knowledge(c: Ctx, t: number) {
  const [, search, select, connect] = rag.beats
  const open = ease(t, 17, 17.95),
    scan = ease(t, search.startSec - 0.25, select.startSec + 0.08)
  const gather = ease(t, select.startSec - 0.08, 22.46)
  const link = rise(t, connect.startSec - 0.45, 23.8)
  const close = ease(t, 26, 27)
  const core = mix(224, 1680, scan)
  const answerX = mix(1360, 960, close),
    y = mix(540, 608, open) - 68 * close
  solid(c, navy)
  c.save()
  c.globalAlpha = open * (1 - close)
  glow(c, 620 + scan * 680, 682, 990, "#1349b88f")
  glow(c, 1700 - 740 * gather, 920, 630, "#186ff947")
  c.restore()
  c.save()
  c.globalAlpha = 1 - close
  const up = ease(t, 21, 21.85)
  reveal(c, find, 960, 238 - 65 * up, 104, white, rise(t, 18.42, 19.04))
  reveal(c, verify, 960, 300, 110, sky, rise(t, 21.48, 22.15))
  caption(
    c,
    "2023   ·   생성형 AI   /   스트리밍 채팅",
    904,
    rise(t, 17.42, 17.95) * (1 - ease(t, 20.25, 20.72)),
    "#c1d7fa"
  )
  caption(
    c,
    "2024–2025   ·   RAG   /   K-water GPT",
    931,
    rise(t, 21, 21.65),
    "#c1d7fa"
  )
  c.save()
  c.globalAlpha *= open * (1 - gather)
  const words = ["업무", "자료", "기준", "계획", "규정", "지침", "보고서"]
  for (let i = 0; i < 14; i++) {
    const u = i % 7,
      d = i < 7 ? 1 : -1
    const depth = 1 + Math.sin(i * 3.14 + u * 4) * 0.52
    const x =
      960 +
      (u - 3) * 416 * depth +
      (t - 18.55) * 91 * depth * d +
      (1 - open) * d * 970
    const Y = y + d * (244 + ((u * 83) % 105)) + (i < 7 ? 151 : -60)
    c.save()
    c.globalAlpha *=
      0.26 * (i < 7 ? 0.43 : 1) * (1 - 0.95 * rise(t, 18.18, 18.69))
    type(
      c,
      words[(i * 3) % 7],
      x,
      Y,
      (172 + 132 * (1 - open)) * depth,
      sky,
      810
    )
    c.restore()
  }
  c.restore()
  const start = mix(0, 224, open)
  line(
    c,
    start,
    y,
    mix(1920, 1680, open),
    y,
    sky,
    11 * (1 - open) + 4 * open * (1 - gather)
  )
  if (!gather) {
    c.save()
    c.globalAlpha *= 1 - rise(t, 18.78, 19.22)
    reveal(c, "질문", 224, y - 116, 66, sky, rise(t, 17.5, 18))
    c.restore()
  }
  for (let i = 0; i < 7; i++) {
    const chosen = i === 1 || i === 4
    const a = rise(t, 17.07 + i * 0.09, 18.08 + i * 0.09)
    const x = 396 + i * 211
    const bright = ease(core, x - 140, x + 10)
    const base = y + Math.sin(i * 2.2) * 54
    const scale = chosen ? 0.91 : 0.59
    c.save()
    c.globalAlpha *=
      a *
      (chosen ? 0.55 + 0.45 * bright : (0.28 - 0.19 * bright) * (1 - gather))
    if (i === 4) c.globalAlpha *= 1 - ease(t, 22.25, 23.21)
    const X = mix(x, chosen ? (i === 1 ? 560 : 807) : x + 340, gather)
    const Y = mix(
      base + (1 - a) * 420 * (i % 2 ? 1 : -1),
      chosen ? y : base + 310,
      gather
    )
    if (chosen) glow(c, X, Y, 246, "#2674fb8a")
    page(
      c,
      X,
      Y,
      a * (scale + (chosen ? 0.18 : 0) * bright),
      (0.11 * Math.sin(i * 4) + (1 - a) * 0.35) * (1 - gather),
      chosen ? bright : 0,
      chosen ? gather : 0
    )
    c.restore()
  }
  if (gather > 0) {
    const evidenceY = (u: number) =>
      y - 38 * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u)
    const path = new Path2D()
    for (let i = 0; i <= 100; i++)
      path.lineTo(661 + 5.4 * i, evidenceY(i / 100))
    c.save()
    c.setLineDash([560 * link, 1200])
    stroke(c, path, gradient(c, 660, y, 1200, y, sky, "#ffffff", blue), 8)
    c.restore()
    const trace = ease(t, 23, 24.63)
    const tip = 1 - trace
    dot(c, 661, y, 33 * trace, "#58c1ff53")
    orb(c, 661 + tip * 540, evidenceY(tip), 19 * link, false)
    for (const [x, s] of [
      [560, "HWP · PDF 원문"],
      [1360, "답변"],
    ] as const) {
      reveal(c, s, x, 815, 53, "#dfedff", link, 680)
    }
  }
  c.restore()
  if (gather < 1) {
    glow(c, core, y, 134 * open * (1 - gather), "#74ceff99")
    orb(c, core, y, 48 * open * (1 - gather))
  }
  for (let j = 0; j < 3; j++) {
    const k = ease(t, 21.03 + j * 0.24, 22.47 + j * 0.2)
    if (k === 0) continue
    const X = mix(j === 1 ? 807 : 560, answerX, k)
    const Y =
      mix(y + 18, y + (j - 1) * 66 * (1 - close), k) -
      Math.sin(Math.PI * k) * (152 - j * 46)
    const w = mix(mix(150, j === 1 ? 349 : 271, k), 80, close)
    const h = mix(mix(24, 49, k), 80, close)
    c.save()
    c.globalAlpha = clamp(k * 6) * (1 - close)
    block(
      c,
      X,
      Y,
      w,
      h,
      h / 2,
      gradient(
        c,
        X - 140,
        Y - 25,
        X + 140,
        Y + 25,
        "#c6edff",
        "#65b8ff",
        "#2168fc"
      )
    )
    c.restore()
  }
  orb(c, answerX, y, 40 * close)
}

export function pause(c: Ctx, t: number) {
  const [but, only, enough] = question.copy.split("\n")
  const out = ease(t, question.beats[3].startSec, 31)
  const lift = ease(t, 27.76, 28.2)
  solid(c, navy)
  c.save()
  c.globalAlpha = 1 - out
  c.translate(0, -170 * out)
  reveal(
    c,
    but,
    960,
    mix(540, 319, lift),
    mix(148, 88, lift),
    white,
    rise(t, 27.5, 27.96)
  )
  reveal(c, only, 960, 475, 132, white, rise(t, 28.13, 28.58))
  reveal(c, enough, 960, 688, 202, sky, rise(t, 28.4, 29.11), 820)
  c.restore()
  const off = ease(t, 27.23, 27.79)
  orb(c, mix(960, 1302, off), 540 - 221 * lift, 40 * (1 - off))
  orb(
    c,
    mix(1399, 426, out),
    mix(748, 540, out) + Math.sin(Math.PI * out) * 148,
    mix(0, 81, out)
  )
}
