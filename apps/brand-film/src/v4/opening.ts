import {
  block,
  blue,
  caption,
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
  paper,
  reveal,
  rise,
  sky,
  solid,
  type,
  white,
  type Ctx,
} from "../draw"
import { scenes } from "../timeline.json"
import { check, glyph, orbPlate, plate, traced, type Artwork } from "./art"
import { controls } from "./controls"

const [question, automation, frontend] = scenes
const [intro, ask] = question.copy.split("\n")
const [repeats, delegate] = automation.copy.split("\n")
const [tech, easy] = frontend.copy.split("\n")

export function opening(c: Ctx, t: number, art: Artwork) {
  const [, verbs, main, leave] = question.beats
  const split = ease(t, verbs.startSec - 0.14, verbs.startSec + 0.28)
  const push = ease(t, main.startSec - 0.29, main.startSec + 0.12)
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
      const icon = (i + 3) % 3
      const round = i === 2 ? ease(t, 2.39, 2.51) : 0
      if (art.studio) {
        const image = [art.studio.enter, art.studio.check, art.studio.repeat][
          icon
        ]
        c.save()
        c.globalAlpha *= 1 - round
        plate(c, image, 1250, y, 39.6)
        c.restore()
        if (round > 0) {
          c.save()
          c.globalAlpha *= round
          dot(c, 1250, y, 33, blue)
          c.restore()
        }
      } else {
        block(c, 1250, y, 66, 66, 21 + 12 * round, k > 0.5 ? blue : "#9cb8db")
        c.save()
        c.globalAlpha *= 1 - round
        if (icon === 1) check(c, 1250, y, 16)
        else
          glyph(
            c,
            icon === 0
              ? "M20.5 4.5V11Q20.5 15 16.5 15H3.5M9 9.5L3.5 15L9 20.5"
              : "M3.7 10A8.6 8.6 0 0 1 19.8 8.4L20.6 9.9M20.6 5.3V9.9H16M20.3 14A8.6 8.6 0 0 1 4.2 15.6L3.4 14.1M3.4 18.7V14.1H8",
            1250,
            y,
            45,
            "white",
            2.55
          )
        c.restore()
      }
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
    const rad = 33 + push * 1417
    c.beginPath()
    c.arc(1250, 540, rad, 0, Math.PI * 2)
    c.clip()
    solid(c, blue)
    c.globalAlpha = ease(push, 0, 0.28)
    solid(c, navy)
    c.globalAlpha = ease(push, 0.19, 0.65)
    const lift = rise(t, main.startSec - 0.14, main.startSec + 0.32)
    for (const i of [-2, -1, 1, 2]) {
      const out = ease(t, 3.57, 4.34)
      const y = 540 + i * (230 + out * 118)
      for (let j = -1; j <= 1; j++) {
        const x = 960 + 1190 * j + Math.sign(i) * (t - 3.45) * 152
        c.save()
        c.globalAlpha *= 0.16 * (1 - out)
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

// Each processed square becomes the middle row of the next typographic grid.
export function automationScene(c: Ctx, t: number, art: Artwork) {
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
  block(
    c,
    960,
    y,
    end * 2,
    mix(66, 6, belt),
    36,
    gradient(c, 100, y, 1820, y, "#bfdfff", blue, "#badbff")
  )
  const progress = clamp(
    (t - process.startSec + 0.28) / (hold.startSec - process.startSec + 0.17)
  )
  const x = mix(960, mix(228, 1692, progress), belt)
  c.save()
  c.globalAlpha = arrive * (1 - align)
  reveal(c, repeats, 960, 245, 106, ink, rise(t, 5.35, 5.87))
  reveal(c, delegate, 960, 377, 119, blue, rise(t, 7.73, 8.17))
  caption(
    c,
    "2020–2021   ·   RPA   /   기술보증기금 · 한국기업데이터",
    880,
    rise(t, 6.82, 7.28)
  )
  c.restore()
  for (let i = -1; i <= 1; i++) {
    const start = rise(t, 5.27 + i * 0.12, 6.02 + i * 0.12)
    if (!start) continue
    const pos = 960 + i * mix(308, 322, align) * start
    const hit =
      ((pos - 228) / 1464) * (hold.startSec - process.startSec + 0.17) +
      process.startSec -
      0.28
    const done = ease(t, hit - 0.13, hit + 0.12)
    const mark = rise(t, hit + 0.05, hit + 0.39)
    const r =
      mix(95, i === 0 ? 54 : 45, align) *
      start *
      (1 + 0.045 * Math.sin(Math.PI * ease(t, hit - 0.12, hit + 0.25)))
    const Y = mix(y, 586, align)
    if (art.studio) {
      if (done < 1) plate(c, art.studio.waiting, pos, Y, r * 1.2)
      c.save()
      c.globalAlpha *= done
      if (mark < 1) plate(c, art.studio.blank, pos, Y, r * 1.2)
      traced(c, art.studio.check, pos, Y, r, mark)
      c.restore()
      continue
    }
    if (done < 1) {
      plate(c, art.ivory, pos, Y, r, 0.15)
      c.save()
      c.globalAlpha = 1 - done
      glyph(
        c,
        "M3.5 6.2L5.1 7.8L8.1 4.5M11.7 6.1H20.5M3.5 12.5L5.1 14L8.1 10.8M11.7 12.4H18M4 18.6H7M11.7 18.6H20.5",
        pos,
        Y,
        r * 1.28,
        "#5186d8",
        1.86
      )
      c.restore()
    }
    c.save()
    c.globalAlpha = done
    plate(c, art.tile, pos, Y, r, 0.12)
    check(c, pos, Y, r * 0.47, mark)
    c.restore()
  }
  orbPlate(c, art, x, y, 58 * arrive * (1 - finish), 0.16)
}

export function frontendScene(c: Ctx, t: number, art: Artwork) {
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
  controls(c, t, art, build, spread, focus)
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
