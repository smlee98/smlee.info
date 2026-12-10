import { scaleUtc } from "@visx/scale"

import type {
  getCareerTimelineData,
  TimelineRoute,
  TimelineSpan,
} from "@/features/portfolio/data/career-timeline"

export type CareerTimelineData = NonNullable<
  ReturnType<typeof getCareerTimelineData>
>

export const TIMELINE_WIDTH = 940
export const TIMELINE_HEIGHT = 397
export const GRID_TOP = 37
export const GRID_BOTTOM = 371
export const EMPLOYMENT_Y = 270
export const PLOT_RIGHT = TIMELINE_WIDTH - 40

const PLOT_LEFT = 24
const TITLE_WIDTH = 168
export const TITLE_LINE_HEIGHT = 14
const DAY = 86_400_000
const LANE_Y = { web: 83, ai: 146, rpa: 210, personal: 334 }

type TimeScale = (date: Date) => number
type Point = { x: number; y: number }
type Diagonal = { from: Point; to: Point }
type Segment = { path: string; kind: "period" | "gap" | "ongoing" }
type LabelBox = Point & { width: number; height: number }

export type TimelineLabel = Point & {
  above: boolean
  lines: string[]
  period: string
  periodY: number
}

function compactMonth(date: Date, includeYear = true) {
  const month = date.toISOString().slice(0, 7)
  return includeYear ? month.slice(2).replace("-", ".") : month.slice(5)
}

function compactPeriod(span: TimelineSpan) {
  if (!span.end) return `${compactMonth(span.start)} 시작`

  const sameYear = span.start.getUTCFullYear() === span.end.getUTCFullYear()
  const start = compactMonth(span.start)
  return sameYear && span.start.getUTCMonth() === span.end.getUTCMonth()
    ? start
    : `${start}–${compactMonth(span.end, !sameYear)}`
}

// Use conservative glyph widths so the first render is stable without a browser
// font measurement or a resize observer. Korean glyphs take one em.
function textWidth(text: string, fontSize: number) {
  const ems = Array.from(text).reduce(
    (width, char) => width + (char.charCodeAt(0) > 255 ? 1 : 0.65),
    0
  )
  return ems * fontSize
}

function wrapTitle(title: string) {
  const lines: string[] = []
  let line = ""

  for (const word of title.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && textWidth(next, 12) > TITLE_WIDTH) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }

  return [...lines, line]
}

function placeLabel(
  span: TimelineSpan,
  anchor: Point,
  placed: LabelBox[],
  preferAbove: boolean,
  diagonals: Diagonal[]
): TimelineLabel | undefined {
  const period = compactPeriod(span)
  const lines = wrapTitle(span.markerLabel ?? span.label)
  const width =
    Math.max(
      ...lines.map((line) => textWidth(line, 12)),
      textWidth(period, 10)
    ) + 8
  const titleOffset = (lines.length - 1) * TITLE_LINE_HEIGHT
  const height = 27 + titleOffset

  for (const offset of [0, -12, 12, -25, 25, -42, 42, -60, 60]) {
    for (const above of [preferAbove, !preferAbove]) {
      const center = Math.min(
        PLOT_RIGHT - width / 2,
        Math.max(PLOT_LEFT + width / 2, anchor.x + offset)
      )
      const left = center - width / 2
      const top = anchor.y + (above ? -height - 7 : 6)
      const box = { x: left, y: top, width, height }
      if (
        top < GRID_TOP ||
        top + height > GRID_BOTTOM ||
        diagonals.some((diagonal) => crossesLabel(diagonal, box)) ||
        placed.some(
          (other) =>
            left < other.x + other.width &&
            left + width > other.x &&
            top < other.y + other.height &&
            top + height > other.y
        )
      ) {
        continue
      }

      placed.push(box)
      return {
        x: center,
        y: top + 12,
        above,
        lines,
        period,
        periodY: top + 25 + titleOffset,
      }
    }
  }
  // A very crowded date still has its marker title and the text description.
}

function crossesLabel({ from, to }: Diagonal, label: LabelBox) {
  const top = Math.max(to.y, label.y)
  const bottom = Math.min(from.y, label.y + label.height)
  if (bottom < top) return false

  const xAt = (y: number) =>
    from.x + ((from.y - y) / (from.y - to.y)) * (to.x - from.x)
  // Fork paths rise as they move right. Leave a small margin for their stroke.
  return label.x < xAt(top) + 3 && label.x + label.width > xAt(bottom) - 3
}

function forkFor(
  route: TimelineRoute,
  x: TimeScale,
  asOf: Date
): Diagonal | undefined {
  if (route.id === "personal") return

  const first = route.spans[0]
  const y = LANE_Y[route.id]
  const startX = x(first.start)
  const width = x(first.end ?? asOf) - startX
  return {
    from: { x: startX, y: EMPLOYMENT_Y },
    to: {
      x: startX + Math.min((EMPLOYMENT_Y - y) * 0.4, Math.max(0, width) * 0.74),
      y,
    },
  }
}

function layoutRoute(
  route: TimelineRoute,
  number: number,
  x: TimeScale,
  asOf: Date,
  placed: LabelBox[],
  fork: Diagonal | undefined,
  diagonals: Diagonal[]
) {
  const y = LANE_Y[route.id]
  const segments: Segment[] = []
  const lastDate = route.spans.reduce(
    (latest, span) => Math.max(latest, +(span.end ?? asOf)),
    -Infinity
  )
  let priorEnd: Date | undefined
  let openDrawn = false

  const milestones = route.spans.map((span, index) => {
    const firstFork = index === 0 ? fork : undefined
    const startX = x(span.start)
    const end = span.end ?? asOf
    const endX = x(end)
    const branchX = firstFork?.to.x ?? startX

    if (priorEnd && priorEnd < span.start) {
      segments.push({ path: `M${x(priorEnd)} ${y}H${startX}`, kind: "gap" })
    }
    if (!priorEnd || end > priorEnd) priorEnd = end

    // Open personal projects share one ongoing track; each keeps its own start.
    if (span.end || !openDrawn) {
      const start = firstFork
        ? `M${startX} ${EMPLOYMENT_Y}L${branchX} ${y}`
        : `M${startX} ${y}`
      segments.push({
        path: `${start}H${endX}`,
        kind: span.end ? "period" : "ongoing",
      })
    }
    if (!span.end) openDrawn = true

    const anchor = { x: span.end ? (branchX + endX) / 2 : startX, y }
    return {
      span,
      start: firstFork?.from ?? { x: startX, y },
      end: span.end ? { x: endX, y } : undefined,
      anchor,
      label: placeLabel(span, anchor, placed, index % 2 === 0, diagonals),
    }
  })

  const firstYear = route.spans[0].start.getUTCFullYear()
  const lastYear = new Date(lastDate).getUTCFullYear()
  const years =
    firstYear === lastYear ? String(firstYear) : `${firstYear}–${lastYear}`
  return {
    id: route.id,
    title: route.label,
    summary: route.summary,
    startX: x(route.spans[0].start),
    periodLabel: openDrawn
      ? `${years} · 진행 중`
      : route.spans.length === 1
        ? route.spans[0].periodLabel
        : years,
    number: String(number).padStart(2, "0"),
    y,
    endX: x(new Date(lastDate)),
    segments,
    milestones,
  }
}

export function getCareerTimelineLayout(data: CareerTimelineData, asOf: Date) {
  const allSpans = [
    data.employment,
    ...data.routes.flatMap((route) => route.spans),
  ]
  const firstYear = new Date(
    Math.min(...allSpans.map((span) => +span.start))
  ).getUTCFullYear()
  const lastDate = new Date(
    Math.max(+asOf, ...allSpans.map((span) => +(span.end ?? span.start)))
  )
  const x = scaleUtc<number>({
    domain: [
      new Date(Date.UTC(firstYear, 0, 1)),
      new Date(+lastDate + 40 * DAY),
    ],
    range: [PLOT_LEFT, PLOT_RIGHT],
  })
  const yearCount = lastDate.getUTCFullYear() - firstYear + 1
  const step = Math.ceil(yearCount / 8)
  const years = Array.from({ length: Math.ceil(yearCount / step) }, (_, i) => {
    const year = firstYear + i * step
    return { year, x: x(new Date(Date.UTC(year, 0, 1))) }
  })
  const placed: LabelBox[] = []
  const plottedRoutes = data.routes.filter((route) => route.spans.length > 0)
  const forks = plottedRoutes.map((route) => forkFor(route, x, asOf))
  const diagonals = forks.filter((fork): fork is Diagonal => !!fork)

  return {
    years,
    nowX: x(asOf),
    employment: {
      startX: x(data.employment.start),
      endX: x(data.employment.end ?? asOf),
      ...data.employment,
    },
    routes: plottedRoutes.map((route, index) =>
      layoutRoute(route, index + 1, x, asOf, placed, forks[index], diagonals)
    ),
  }
}

export function getRouteScrollLeft(
  route: { startX: number; endX: number },
  viewport: { scrollLeft: number; clientWidth: number; scrollWidth: number }
) {
  const { scrollLeft, clientWidth, scrollWidth } = viewport
  const { startX, endX } = route

  if (startX >= scrollLeft && endX <= scrollLeft + clientWidth) {
    return scrollLeft
  }

  const padding = 16
  const fits = endX - startX <= clientWidth - padding * 2
  const left = fits ? (startX + endX - clientWidth) / 2 : startX - padding
  return Math.max(0, Math.min(left, scrollWidth - clientWidth))
}
