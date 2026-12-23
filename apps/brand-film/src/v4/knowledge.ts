import {
  caption,
  ease,
  glow,
  line,
  mix,
  navy,
  reveal,
  rise,
  sky,
  solid,
  type,
  white,
  type Ctx,
} from "../draw"
import { scenes } from "../timeline.json"
import { orbPlate, plate, type Artwork } from "./art"
import { excerpt, page, response } from "./evidence"
import { connector, smooth } from "./flow"

const [, , , rag, question] = scenes
const [find, verify] = rag.copy.split("\n")

// The search ray and the evidence line are two states of the same axis.
export function knowledge(c: Ctx, t: number, art: Artwork) {
  const [, search, select, connect] = rag.beats
  const open = ease(t, 17, 17.95),
    scan = ease(t, search.startSec - 0.25, select.startSec + 0.08)
  const gather = ease(t, select.startSec - 0.08, 22.46)
  const link = rise(t, connect.startSec - 0.45, 23.8) * (1 - ease(t, 26, 26.39))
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
  c.save()
  c.globalAlpha *= 1 - gather
  line(c, start, y, 1920 - start, y, sky, mix(11, 4, open))
  c.globalAlpha *= 1 - rise(t, 18.78, 19.22)
  reveal(c, "질문", 224, y - 116, 66, sky, rise(t, 17.5, 18))
  c.restore()
  const pick = ease(t, 21.03, 21.39)
  const verifyBack = ease(t, 23.48, 24.81)
  const highlight = Math.sin(Math.PI * ease(t, 24.59, 25.09))
  const sourceX = mix(607, 560, gather)
  const sourceY = mix(y + Math.sin(2.2) * 54, 582, gather)
  const citationY = 582 + 34 * 1.25
  if (link > 0) {
    c.save()
    c.globalAlpha *= link
    // Launch from the sentence in the answer, return to the same citation
    // on the folded sheet. The connector sits behind the bubble edge.
    connector(
      c,
      (u) => [mix(1150, 645, u), mix(571, citationY, smooth(u))],
      link,
      6,
      verifyBack
    )
    c.restore()
  }
  for (const i of [0, 2, 3, 5, 6, 4, 1]) {
    const chosen = i === 1 || i === 4
    const a = rise(t, 17.07 + i * 0.075, 18.08 + i * 0.075)
    const x = 396 + i * 211
    const lit = ease(core, x - 82, x + 77)
    const base = y + Math.sin(i * 2.2) * 54
    const depth = chosen ? 1 : 0.67 - 0.105 * lit
    const reduce = i === 4 ? ease(t, 21.19, 21.72) : 0
    const X = i === 1 ? sourceX : mix(x, chosen ? 780 : x, gather)
    const Y =
      (i === 1 ? sourceY : mix(base, chosen ? 582 : base + 120, gather)) +
      (1 - a) * 420 * (i % 2 ? 1 : -1)
    const size = chosen
      ? mix(0.91 + 0.18 * lit, i === 1 ? 1.25 : 1.07, gather)
      : depth
    c.save()
    c.globalAlpha *=
      a *
      (chosen
        ? (0.64 + 0.36 * lit) * (1 - reduce)
        : (0.46 - 0.2 * lit) * (1 - gather))
    if (chosen) glow(c, X, Y, 246, "#3486ff40")
    if (art.studio) {
      const base = i === 1 ? "page" : i % 2 ? "page2" : "page0"
      const chosenSource = i === 1 ? pick : 0
      c.translate(X, Y)
      c.rotate((0.11 * Math.sin(i * 4) + (1 - a) * 0.35) * (1 - gather))
      const r = a * size * 151
      if (chosenSource < 1) plate(c, art.studio[base], 0, 0, r)
      if (chosenSource > 0) {
        c.globalAlpha *= chosenSource
        plate(c, art.studio.picked, 0, 0, r)
        if (highlight > 0) {
          c.globalAlpha *= highlight * 0.5
          glow(c, r * 0.41, r * 0.23, 32, "#4dbeffcc")
        }
      }
    } else
      page(
        c,
        X,
        Y,
        a * size,
        (0.11 * Math.sin(i * 4) + (1 - a) * 0.35) * (1 - gather),
        i,
        chosen ? lit : 0,
        i === 1 ? pick : 0,
        highlight
      )
    c.restore()
  }
  if (art.studio) {
    studioAnswer(c, art.studio, answerX, sourceX, sourceY, t, close)
  } else {
    response(c, answerX, mix(582, 540, close), t, close)
    excerpt(c, t, sourceX, sourceY + 40)
  }
  if (link > 0) {
    // The last section is printed on the sheet, up to the source pin.
    if (link > 0.99)
      line(
        c,
        art.studio ? 648 : 657,
        citationY,
        art.studio ? 686 : 679,
        citationY,
        "#398aff",
        5
      )
    for (const [x, label] of [
      [560, "HWP · PDF 원문"],
      [1360, "답변"],
    ] as const)
      reveal(c, label, x, 815, 53, "#dfedff", link, 680)
  }
  c.restore()
  orbPlate(c, art, core, y, 48 * open * (1 - gather))
  orbPlate(c, art, answerX, y, 40 * close)
}

export function pause(c: Ctx, t: number, art: Artwork) {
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
  orbPlate(c, art, mix(960, 1302, off), 540 - 221 * lift, 40 * (1 - off))
  orbPlate(
    c,
    art,
    mix(1399, 426, out),
    mix(748, 540, out) + Math.sin(Math.PI * out) * 148,
    mix(0, 81, out)
  )
}
// Keep the projected quote in precisely the same gate as the complete
// reply. Reveal rows of the final render rather than painting UI on top.
function studioAnswer(
  c: Ctx,
  plates: Record<string, HTMLImageElement>,
  x: number,
  fromX: number,
  fromY: number,
  t: number,
  close: number
) {
  const appear = rise(t, 21.96, 22.4)
  const vanish = ease(close, 0, 0.69)
  if (appear > 0 && close < 1) {
    c.save()
    c.translate(x, mix(582, 540, close))
    c.scale(
      mix(0.66 + 0.34 * appear, 0.19, close),
      mix(0.8 + 0.2 * appear, 0.29, close)
    )
    c.globalAlpha *= appear
    const arrived = ease(t, 22.39, 22.44) * (1 - vanish)
    if (arrived < 1) plate(c, plates.shell, 0, 0, 248)
    if (arrived > 0) {
      c.globalAlpha *= arrived
      plate(c, plates.cited, 0, 0, 248)
      for (const [y, h, delay] of [
        [-144, 97, 0],
        [23, 43, 0.23],
        [66, 54, 0.35],
      ]) {
        const a = rise(t, 22.41 + delay, 22.81 + delay)
        if (a === 0) continue
        c.save()
        c.beginPath()
        c.rect(-185, y, 370 * a, h)
        c.clip()
        plate(c, plates.reply, 0, 0, 248)
        c.restore()
      }
    }
    c.restore()
  }
  const f = ease(t, 21.24, 22.435)
  if (f > 0 && f < 1) {
    c.save()
    c.globalAlpha *= Math.min(1, f * 12) * (1 - ease(t, 22.39, 22.44))
    c.translate(
      mix(fromX, 1360, f),
      mix(fromY + 40, 571, f) - 87 * Math.sin(Math.PI * f) ** 2
    )
    c.rotate(-0.06 * Math.sin(Math.PI * 2 * f))
    const r = mix(135, 248, f)
    plate(c, plates.excerpt, 0, r * 0.046, r)
    c.restore()
  }
}
