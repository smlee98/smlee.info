import { describe, expect, it } from "vitest"

import { getCareerTimelineData } from "@/features/portfolio/data/career-timeline"

import {
  EMPLOYMENT_Y,
  getCareerTimelineLayout,
  getRouteScrollLeft,
  GRID_BOTTOM,
  GRID_TOP,
  PLOT_RIGHT,
} from "./career-timeline-layout"

const asOf = new Date("2026-12-10T00:00:00Z")
const data = getCareerTimelineData(asOf)
if (!data) throw new Error("Expected career timeline fixture")

const layout = getCareerTimelineLayout(data, asOf)

describe("scrolling to a selected route", () => {
  it("does not move an already visible route", () => {
    expect(
      getRouteScrollLeft(
        { startX: 200, endX: 380 },
        { scrollLeft: 160, clientWidth: 270, scrollWidth: 940 }
      )
    ).toBe(160)
  })

  it("centers a route that fits and clamps the scroll range", () => {
    expect(
      getRouteScrollLeft(
        { startX: 800, endX: 900 },
        { scrollLeft: 0, clientWidth: 270, scrollWidth: 940 }
      )
    ).toBe(670)
  })

  it("brings the start into view when the route is wider than the viewport", () => {
    expect(
      getRouteScrollLeft(
        { startX: 400, endX: 850 },
        { scrollLeft: 0, clientWidth: 270, scrollWidth: 940 }
      )
    ).toBe(384)
  })
})

function route(id: (typeof layout.routes)[number]["id"]) {
  const match = layout.routes.find((item) => item.id === id)
  if (!match) throw new Error(`Expected ${id} route`)
  return match
}

function expectedX(date: Date) {
  const [first, second] = layout.years
  const start = Date.UTC(first.year, 0, 1)
  const end = Date.UTC(second.year, 0, 1)
  return first.x + ((+date - start) / (end - start)) * (second.x - first.x)
}

describe("career timeline geometry", () => {
  it("keeps the fixed legend's period labels compact", () => {
    expect(route("web").periodLabel).toBe("2024.03–2026.08")
    expect(route("ai").periodLabel).toBe("2024–2026")
    expect(route("rpa").periodLabel).toBe("2021–2022")
    expect(route("personal").periodLabel).toBe("2026 · 진행 중")
  })

  it("uses a UTC time axis and separates completed employment from today", () => {
    expect(layout.years.map(({ year }) => year)).toEqual([
      2020, 2021, 2022, 2023, 2024, 2025, 2026,
    ])
    for (const { x, year } of layout.years) {
      expect(x).toBeCloseTo(expectedX(new Date(Date.UTC(year, 0, 1))), 8)
    }

    const { start, end, startX, endX } = layout.employment
    expect(startX).toBeCloseTo(expectedX(start), 8)
    expect(end).toEqual(new Date("2026-08-21T00:00:00Z"))
    expect(endX).toBeCloseTo(expectedX(new Date("2026-08-21T00:00:00Z")), 8)
    expect(layout.nowX).toBeCloseTo(expectedX(asOf), 8)
    expect(startX).toBeLessThan(endX)
    expect(endX).toBeLessThan(layout.nowX)
  })

  it.each(["web", "ai", "rpa"] as const)(
    "forks the %s route from employment at its actual start",
    (id) => {
      const lane = route(id)
      const [milestone] = lane.milestones
      const [period] = lane.segments
      const commands = /^M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)H([\d.]+)$/.exec(
        period.path
      )
      if (!commands) throw new Error(`Expected one diagonal fork for ${id}`)
      const [, startX, startY, bendX, bendY, endX] = commands.map(Number)

      expect(period.kind).toBe("period")
      expect(startX).toBeCloseTo(expectedX(milestone.span.start), 8)
      expect(startY).toBe(EMPLOYMENT_Y)
      expect(bendY).toBe(lane.y)
      expect(bendX).toBeGreaterThan(startX)
      expect(bendX).toBeLessThanOrEqual(endX)
      expect(endX).toBe(milestone.end?.x)
    }
  )

  it("keeps AI gaps separate and aligns the last work stops with retirement", () => {
    const ai = route("ai")
    expect(ai.segments.map(({ kind }) => kind)).toEqual([
      "period",
      "gap",
      "period",
      "gap",
      "period",
    ])
    for (const [index, previous] of ai.milestones.slice(0, -1).entries()) {
      const gap = ai.segments[index * 2 + 1]
      const next = ai.milestones[index + 1]
      expect(previous.end?.x).toBeLessThan(next.start.x)
      expect(gap.path).toBe(`M${previous.end?.x} ${ai.y}H${next.start.x}`)
    }
    expect(ai.endX).toBeCloseTo(layout.employment.endX, 8)
    expect(route("web").endX).toBeCloseTo(layout.employment.endX, 8)
    expect(route("rpa").endX).toBeLessThan(layout.employment.endX)
  })

  it("shows both open personal starts on one ongoing line ending at today", () => {
    const personal = route("personal")
    const [first, second] = personal.milestones
    expect(first.start.x).toBeCloseTo(expectedX(first.span.start), 8)
    expect(first.start.y).toBe(personal.y)
    expect(second.start.x).toBeCloseTo(expectedX(second.span.start), 8)
    expect(second.start.y).toBe(personal.y)
    expect(first.start.x).toBeLessThan(second.start.x)
    expect(first.end).toBeUndefined()
    expect(second.end).toBeUndefined()
    expect(personal.segments).toEqual([
      {
        kind: "ongoing",
        path: `M${first.start.x} ${personal.y}H${layout.nowX}`,
      },
    ])
  })

  it("places all eight milestone labels in the plot and staggers close starts", () => {
    const milestones = layout.routes.flatMap((lane) => lane.milestones)
    expect(milestones).toHaveLength(8)
    for (const { span, label } of milestones) {
      if (!label) throw new Error(`Expected visible label for ${span.id}`)
      expect(label.lines.join(" ")).toBe(span.markerLabel ?? span.label)
      expect(label.x).toBeGreaterThan(0)
      expect(label.x).toBeLessThan(PLOT_RIGHT)
      expect(label.y - 12).toBeGreaterThanOrEqual(GRID_TOP)
      expect(label.periodY).toBeLessThanOrEqual(GRID_BOTTOM)
    }

    const personal = route("personal")
    const [first, second] = personal.milestones
    expect(second.start.x - first.start.x).toBeLessThan(30)
    expect(first.label?.y).toBeLessThan(personal.y)
    expect(second.label?.y).toBeGreaterThan(personal.y)
  })

  it("wraps long project titles without removing words or crowding the date", () => {
    const source = data?.routes.find(({ id }) => id === "web")
    if (!source) throw new Error("Missing web route")
    const longTitle = route("ai").milestones[0].span.label
    const { routes } = getCareerTimelineLayout(
      {
        ...data,
        routes: [
          {
            ...source,
            spans: [
              { ...source.spans[0], label: longTitle, markerLabel: undefined },
            ],
          },
        ],
      },
      asOf
    )
    const { span, label } = routes[0].milestones[0]
    if (!label) throw new Error("Expected visible AI project label")
    expect(label.lines.length).toBeGreaterThan(1)
    expect(label.lines.join(" ")).toBe(span.label)
    expect(label.periodY - label.y).toBeGreaterThan(13)
  })

  it("shifts labels sharing the same side when three milestones overlap", () => {
    const { routes } = getCareerTimelineLayout(
      {
        ...data,
        routes: [
          {
            id: "personal",
            label: "개인·오픈소스",
            summary: "개인 프로젝트를 만들었어요.",
            spans: ["AA", "BB", "CC"].map((name) => ({
              id: name,
              label: name,
              start: new Date("2024-01-01T00:00:00Z"),
              end: new Date("2024-01-31T00:00:00Z"),
              periodLabel: "2024.01",
            })),
          },
        ],
      },
      asOf
    )
    const labels = routes[0].milestones.map(({ span, label }) => {
      if (!label) throw new Error(`Expected visible label for ${span.id}`)
      return label
    })

    expect(new Set(labels.map(({ above }) => above)).size).toBe(2)
    for (const [index, first] of labels.entries()) {
      for (const second of labels.slice(index + 1)) {
        if (first.above === second.above) {
          expect(Math.abs(first.x - second.x)).toBeGreaterThan(32)
        }
      }
    }
  })
})
