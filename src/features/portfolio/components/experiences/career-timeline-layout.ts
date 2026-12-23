import type {
  getCareerTimelineData,
  TimelineRoute,
  TimelineSpan,
} from "@/features/portfolio/data/career-timeline"

export type CareerTimelineData = NonNullable<
  ReturnType<typeof getCareerTimelineData>
>

export const TIMELINE_WIDTH = 940
export const TIMELINE_HEIGHT = 463
export const GRID_TOP = 37
export const GRID_BOTTOM = 437
export const EMPLOYMENT_Y = 68
export const EMPLOYMENT_GROUP_BOTTOM = 367
export const PLOT_RIGHT = TIMELINE_WIDTH - 40

const PLOT_LEFT = 24
const TITLE_WIDTH = 168
export const TITLE_LINE_HEIGHT = 14
const DAY = 86_400_000
const LANE_Y = { rpa: 127, publishing: 193, web: 259, ai: 325, personal: 400 }

type TimeScale = (date: Date) => number
type Point = { x: number; y: number }
type Segment = { path: string; kind: "period" | "gap" | "ongoing" }
type LabelBox = Point & { width: number; height: number }
type EmploymentBranch = {
  id: TimelineRoute["id"]
  start: Point
  end: Point
  path: string
}

export function groupCareerRoutes<T extends { id: TimelineRoute["id"] }>(
  routes: T[]
) {
  return {
    employmentRoutes: routes.filter(({ id }) => id !== "personal"),
    personalRoutes: routes.filter(({ id }) => id === "personal"),
  }
}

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
  preferAbove: boolean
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

function layoutRoute(
  route: TimelineRoute,
  number: number,
  x: TimeScale,
  asOf: Date,
  placed: LabelBox[]
) {
  const y = LANE_Y[route.id]
  const segments: Segment[] = []
  const lastDate = route.spans.reduce(
    (latest, span) => Math.max(latest, +(span.end ?? asOf)),
    -Infinity
  )
  let priorEnd: Date | undefined
  let openDrawn = false

  const stations = route.spans.map((span, index) => {
    const startX = x(span.start)
    const end = span.end ?? asOf
    const endX = x(end)
    const next = route.spans[index + 1]
    // Consecutive periods share a visible station rather than stacking dots
    // a fraction of a pixel apart. Their actual dates and bars stay separate.
    const sharesStationWithNext =
      !!span.end && !!next && +next.start - +span.end === DAY
    if (priorEnd && priorEnd < span.start) {
      segments.push({
        path: `M${x(priorEnd)} ${y}H${startX}`,
        kind: "gap",
      })
    }
    if (!priorEnd || end > priorEnd) priorEnd = end

    // Open personal projects share one ongoing track; each keeps its own start.
    if (span.end || !openDrawn) {
      segments.push({
        path: `M${startX} ${y}H${endX}`,
        kind: span.end ? "period" : "ongoing",
      })
    }
    if (!span.end) openDrawn = true

    const anchor = { x: span.end ? (startX + endX) / 2 : startX, y }
    return {
      span,
      start: { x: startX, y },
      end: span.end ? { x: endX, y } : undefined,
      sharesStationWithNext,
      anchor,
    }
  })

  // Near the right edge, reserve space for the newest personal project first.
  // Earlier labels can then shift left without crossing the newer markers.
  const fromRight = route.id === "personal"
  const ordered = fromRight ? [...stations].reverse() : stations
  const milestones = ordered.map((station, i) => {
    const index = fromRight ? stations.length - 1 - i : i
    return {
      ...station,
      label: placeLabel(station.span, station.anchor, placed, index % 2 === 0),
    }
  })
  if (fromRight) milestones.reverse()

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

function getEmploymentBranches(
  routes: TimelineRoute[],
  x: TimeScale,
  asOf: Date,
  employmentStart: number,
  employmentEnd: number
): EmploymentBranch[] {
  const { employmentRoutes } = groupCareerRoutes(routes)
  const upperTracks: { left: number; right: number }[] = []

  return employmentRoutes
    .sort((a, b) => LANE_Y[a.id] - LANE_Y[b.id])
    .flatMap((route) => {
      const end = { x: x(route.spans[0].start), y: LANE_Y[route.id] }
      let stemX = end.x
      // Start directly above the station unless an upper rail is in the way.
      // Scan right-to-left so a moved stem can also clear overlapping rails.
      for (const { left, right } of upperTracks) {
        if (stemX > left && stemX < right) stemX = left
      }
      upperTracks.push({
        left: end.x - 10,
        right: Math.max(...route.spans.map(({ end }) => x(end ?? asOf))) + 10,
      })
      upperTracks.sort((a, b) => b.left - a.left)
      if (
        end.x < employmentStart ||
        end.x > employmentEnd ||
        stemX < employmentStart
      )
        return []

      const start = { x: stemX, y: EMPLOYMENT_Y }
      const drop = `M${start.x} ${start.y}V${end.y}`
      const path = stemX === end.x ? drop : `${drop}H${end.x}`
      return [{ id: route.id, start, end, path }]
    })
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
  const start = Date.UTC(firstYear, 0, 1)
  const duration = lastDate.getTime() + 40 * DAY - start
  const x: TimeScale = (date) => {
    const fraction = (date.getTime() - start) / duration
    return PLOT_LEFT * (1 - fraction) + PLOT_RIGHT * fraction
  }
  const yearCount = lastDate.getUTCFullYear() - firstYear + 1
  const step = Math.ceil(yearCount / 8)
  const years = Array.from({ length: Math.ceil(yearCount / step) }, (_, i) => {
    const year = firstYear + i * step
    return { year, x: x(new Date(Date.UTC(year, 0, 1))) }
  })
  const plottedRoutes = data.routes.filter((route) => route.spans.length > 0)
  const employmentStart = x(data.employment.start)
  const employmentEnd = x(data.employment.end ?? asOf)
  const employmentBranches = getEmploymentBranches(
    plottedRoutes,
    x,
    asOf,
    employmentStart,
    employmentEnd
  )
  const placed: LabelBox[] = employmentBranches.map(({ start, end }) => ({
    x: start.x - 3,
    y: start.y,
    width: 6,
    height: end.y - start.y,
  }))

  return {
    years,
    nowX: x(asOf),
    employmentBranches,
    employment: {
      startX: employmentStart,
      endX: employmentEnd,
      ...data.employment,
    },
    routes: plottedRoutes.map((route, index) =>
      layoutRoute(route, index + 1, x, asOf, placed)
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
