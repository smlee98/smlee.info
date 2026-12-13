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
  ice,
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
  type,
  white,
  type Ctx,
} from "./draw"
import { scenes } from "./timeline.json"

const [question, automation, frontend] = scenes
const [intro, ask] = question.copy.split("\n")
const [repeats, delegate] = automation.copy.split("\n")
const [tech, easy] = frontend.copy.split("\n")

export function opening(c: Ctx, t: number) {
  const [, verbs, main, leave] = question.beats
  const split = ease(t, verbs.startSec - 0.14, verbs.startSec + 0.28)
  const push = ease(t, main.startSec - 0.37, main.startSec + 0.09)
  const fold = ease(t, leave.startSec, question.endSecExclusive - 0.12)
  solid(c, paper)
  if (push < 1) {
    const offset = ease(t, 1.64, 1.95) + ease(t, 2.09, 2.39)
    const x = mix(960, 760, split)
    reveal(c, intro, x, 540, 110, ink, 0.75 + 0.25 * rise(t, -0.03, 0.47))
    c.save()
    c.globalAlpha = split
    crop(c, 1155, 241, 510, 598)
    for (let i = -2; i < 5; i++) {
      const d = i - offset
      const k = clamp(1 - Math.abs(d))
      const y = 540 + 139 * d
      c.save()
      c.globalAlpha *= clamp(1 - Math.abs(d) / 2.25) * (0.31 + 0.69 * k)
      block(c, 1250, y, 66, 66, 20, k > 0.5 ? blue : "#b5cae2")
      if (i === 1) check(c, 1250, y, 15, 1, "#ffffff")
      else if (i === 0) {
        line(c, 1236, y - 5, 1263, y - 5, "white", 5)
        line(c, 1236, y + 6, 1251, y + 6, "white", 5)
      } else dot(c, 1250, y, 10, "white")
      type(
        c,
        ["입력", "확인", "반복"][(i + 3) % 3],
        1325,
        y,
        93 + 17 * k,
        k > 0.5 ? blue : muted,
        740,
        "left"
      )
      c.restore()
    }
    c.restore()
  }
  if (push > 0) {
    c.save()
    const rad = push * 1450
    c.beginPath()
    c.arc(1250, 540, rad, 0, Math.PI * 2)
    c.clip()
    solid(c, navy)
    const lift = rise(t, main.startSec - 0.14, main.startSec + 0.32)
    for (const i of [-2, -1, 1, 2]) {
      const out = ease(t, 3.57, 4.34)
      const y = 540 + i * (230 + out * 118)
      for (let j = -1; j <= 1; j++) {
        const x = 960 + 1190 * j + Math.sign(i) * (t - 3.45) * 152
        c.save()
        c.globalAlpha = 0.16 * (1 - out)
        type(c, ask, x, y, 210, sky, 820)
        c.restore()
      }
    }
    const scale = mix(1.41, 1, lift)
    c.save()
    c.translate(960, 540)
    c.scale(scale, scale)
    crop(c, -960, -153, 1920, 310 * (1 - fold))
    type(
      c,
      ask,
      0,
      fold * 110,
      217,
      gradient(c, -600, 0, 570, 0, sky, white, "#ffffff"),
      830
    )
    c.restore()
    const h = 18 + ease(t, 4.45, 4.98) * 48
    const stain = rise(t, 4.13, 4.62)
    block(
      c,
      960,
      mix(690, 540, fold),
      stain * mix(1110, 116, fold),
      h,
      h / 2,
      blue
    )
    c.restore()
  }
}

function tile(
  c: Ctx,
  x: number,
  y: number,
  size: number,
  done: number,
  squash: number
) {
  const w = mix(size, 316, squash),
    h = mix(size, 80, squash)
  c.save()
  c.translate(x, y)
  const soft = gradient(
    c,
    -w / 2,
    -h / 2,
    w / 3,
    h / 2,
    "#ffffff",
    "#edf6ff",
    "#bcd8ff"
  )
  const enamel = gradient(
    c,
    -w / 2,
    -h / 2,
    w / 2,
    h / 2,
    "#9ad9ff",
    "#398eff",
    "#1555e9"
  )
  block(c, 0, 10 * (1 - squash), w, h, 42, "#89afe4")
  block(c, 0, 0, w, h, 42, soft)
  c.save()
  crop(c, -w / 2, -h * 0.5, w * done, h)
  block(c, 0, 0, w, h, 42, enamel)
  c.restore()
  c.globalAlpha = (1 - squash) * clamp(size / 164)
  if (done < 0.9) {
    c.globalAlpha *= 1 - done
    for (let j = -1; j <= 1; j++)
      block(c, j === 1 ? -13 : 0, j * 28, j === 1 ? 54 : 80, 11, 6, "#739ed5")
  }
  c.globalAlpha = (1 - squash) * clamp(size / 164)
  check(c, 0, 0, 39, ease(done, 0.28, 1), "white")
  c.restore()
}

// Each processed square becomes the middle row of the next typographic grid.
export function automationScene(c: Ctx, t: number) {
  const [, process, hold, exit] = automation.beats
  const arrive = ease(t, 5, 5.64)
  const align = ease(t, exit.startSec, automation.endSecExclusive)
  const belt = ease(t, 5, 5.66)
  const finish = ease(t, hold.startSec - 0.38, hold.startSec + 0.2)
  solid(c, navy)
  if (arrive > 0) {
    dot(c, 960, 540, 1160 * arrive, ice)
    c.save()
    c.globalAlpha = arrive
    glow(c, 990, 135, 900, "#ffffffec")
    c.restore()
  }
  const y = mix(540, 603, belt)
  const end = mix(58, 1090, belt) * (1 - align)
  block(c, 960, y, end * 2, mix(66, 8, belt), 36, blue)
  const progress = clamp(
    (t - process.startSec + 0.28) / (hold.startSec - process.startSec + 0.17)
  )
  const x = mix(960, mix(228, 1692, progress), belt)
  c.save()
  c.globalAlpha = arrive * (1 - align)
  for (const i of [-1, 1])
    for (let j = 0; j < 20; j++) {
      const X = 960 + i * (510 + j * 32 - ((t * 64) % 32))
      dot(c, X, y, 5, X < x ? blue : "#aacdec")
    }
  reveal(c, repeats, 960, 245, 106, ink, rise(t, 5.35, 5.87))
  reveal(c, delegate, 960, 377, 119, blue, rise(t, 7.73, 8.17))
  caption(
    c,
    "2020–2021   ·   RPA   /   기술보증기금 · 한국기업데이터",
    880,
    rise(t, 6.82, 7.28)
  )
  c.restore()
  for (let i = 0; i < 3; i++) {
    const start = rise(t, 5.15 + i * 0.12, 5.9 + i * 0.12)
    const pos = 960 + (i - 1) * mix(308, 370, align) * start
    const done = ease(x, pos - 132, pos + 125) * belt
    if (start > 0)
      tile(
        c,
        pos,
        y - 26 * Math.sin(Math.PI * done) + align * 5,
        190 * start,
        done,
        align
      )
  }
  const fly = arrive * (1 - finish)
  orb(c, x, y, 58 * fly)
  if (fly > 0) {
    c.save()
    c.globalAlpha = fly * 0.34
    orb(c, x - 71 * progress, y, 17)
    c.restore()
  }
}

const strips = [
  [-1, 205, 0],
  [1, 335, 1],
  [-1, 286, 2],
  [1, 200, 0],
  [-1, 246, 1],
]
export function frontendScene(c: Ctx, t: number) {
  const [, expand, label, exit] = frontend.beats
  const time = t - frontend.startSec
  const build = rise(time, 0, 1.15)
  const spread = ease(t, expand.startSec - 0.2, expand.startSec + 0.67)
  const focus = ease(t, exit.startSec, 16.45)
  const wipe = ease(t, 16.26, 17)
  solid(c, ice)
  glow(c, 990, 135, 900, "#ffffffec")
  c.save()
  c.globalAlpha = 1 - focus
  reveal(c, tech, 960, 177, 93, ink, rise(time, 0.06, 0.55))
  reveal(c, easy, 960, 299, 100, blue, rise(time, 1.08, 1.54))
  caption(c, "WEB PUBLISHING   →   FRONTEND", 853, rise(time, 0.75, 1.27), blue)
  caption(
    c,
    "농협은행 88개 화면   ·   교보생명 100여 개 화면",
    925,
    rise(t, label.startSec - 0.71, label.startSec - 0.21)
  )
  c.restore()
  for (let row = -2; row <= 2; row++) {
    const [dir, base, k] = strips[row + 2]
    for (let col = -5; col <= 5; col++) {
      const center = row === 0 && col === 0
      const opening = row === 0 && Math.abs(col) < 2
      const ap = opening
        ? 1
        : rise(
            time,
            0.08 * Math.abs(col) + 0.1 * Math.abs(row),
            0.82 + 0.08 * Math.abs(col) + 0.1 * Math.abs(row)
          )
      if (!ap) continue
      const side = dir * (spread * 1.2 + time * 0.16)
      const delta = row === 0 ? 0 : Math.sin(row * 7.5) * 130 + side * 216
      const X = 960 + col * mix(370, base + 29, build) + delta * ap
      // A travelling compression wave crosses the grid, then unwinds.
      const crest = Math.sin(
        Math.PI * ease(t, 12.48 + X * 0.00048, 13.59 + X * 0.00048)
      )
      const Y = mix(608, 587, build) + row * 84 * ap + crest * (10 - 6 * row)
      const w = mix(316, base, build) * ap
      const h = mix(80, 59, build) * ap * (1 - 0.2 * crest)
      const key = Math.abs(col + row + k) % 4
      if (!center) {
        c.save()
        c.globalAlpha = (1 - focus) * ap
        const fill =
          row === 0 && Math.abs(col) === 1
            ? gradient(
                c,
                X - w / 2,
                Y - 20,
                X + w / 2,
                Y + 20,
                "#9ad9ff",
                "#398eff",
                "#1555e9"
              )
            : [blue, "#afd5ff", "#ffffff", "#d2e7ff"][key]
        block(c, X, Y, w, h, h / 2, fill)
        if ((key === 2 || key === 3) && !opening) {
          const dx =
            (w - h) *
            (0.5 - ease(t, 12.3 + 0.06 * (col + 5), 13.07 + 0.06 * (col + 5)))
          dot(c, X + dx, Y, h * 0.43, key === 2 ? blue : "white")
        }
        c.restore()
      }
    }
  }
  const barW = mix(mix(316, strips[2][1], build), 2220, focus)
  const barH = mix(mix(80, 59, build), 13, focus)
  const y =
    mix(mix(608, 587, build), 540, focus) +
    10 * Math.sin(Math.PI * ease(t, 12.94, 14.05))
  block(
    c,
    960,
    y,
    barW,
    barH,
    barH / 2,
    gradient(c, 800, 500, 1120, 600, "#8eceff", "#398eff", "#1555e9")
  )
  if (wipe > 0) {
    // Unfurl the two edges from the selected line rather than cutting to dark.
    const edge = 560 * wipe
    const swell = Math.sin(Math.PI * wipe) * 168
    c.beginPath()
    c.moveTo(0, 540 - edge)
    c.bezierCurveTo(
      620,
      540 - edge + swell,
      1170,
      540 - edge - swell * 2,
      1920,
      540 - edge
    )
    c.lineTo(1920, 540 + edge)
    c.bezierCurveTo(
      1300,
      540 + edge - swell,
      750,
      540 + edge + swell * 2,
      0,
      540 + edge
    )
    c.fillStyle = navy
    c.fill()
    line(c, 0, 540, 1920, 540, sky, 11)
  }
}
