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
    expect(route("web").periodLabel).toBe("2023–2026")
    expect(route("ai").periodLabel).toBe("2023–2026")
    expect(route("rpa").periodLabel).toBe("2020–2021")
    expect(route("publishing").periodLabel).toBe("2021–2022")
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
    expect(layout.years[0].x).toBe(24)
    const paddedEnd = new Date(asOf)
    paddedEnd.setUTCDate(paddedEnd.getUTCDate() + 40)
    expect(expectedX(paddedEnd)).toBeCloseTo(PLOT_RIGHT, 8)
    expect(startX).toBeLessThan(endX)
    expect(endX).toBeLessThan(layout.nowX)
  })

  it.each(["web", "ai", "rpa", "publishing"] as const)(
    "keeps the %s route on its own lane from the actual project start",
    (id) => {
      const lane = route(id)
      const [milestone] = lane.milestones
      const [period] = lane.segments
      expect(period.kind).toBe("period")
      expect(milestone.start.x).toBeCloseTo(expectedX(milestone.span.start), 8)
      expect(milestone.start.y).toBe(lane.y)
      expect(lane.y).not.toBe(EMPLOYMENT_Y)
      expect(period.path).toBe(
        `M${milestone.start.x} ${lane.y}H${milestone.end?.x}`
      )
      expect(lane.segments.every(({ path }) => !path.includes("L"))).toBe(true)
    }
  )

  it("shows the shared March period for OCR Viewer and the pilot on distinct lanes", () => {
    const [ocr] = route("web").milestones
    const [pilot] = route("ai").milestones
    expect(ocr.span.id).toBe("gridone-ocr-viewer")
    expect(pilot.span.id).toBe("national-assembly-ai-pilot")
    expect(pilot.start.x).toBeLessThan(ocr.end!.x)
    expect(ocr.end!.y).not.toBe(pilot.start.y)
  })

  it("branches only work routes from the employer without crossing earlier tracks", () => {
    expect(layout.employmentBranches.map(({ id }) => id)).toEqual([
      "rpa",
      "publishing",
      "web",
      "ai",
    ])

    for (const { id, start, end, path } of layout.employmentBranches) {
      const lane = route(id)
      expect(start.y).toBe(EMPLOYMENT_Y)
      expect(start.x).toBeGreaterThanOrEqual(layout.employment.startX)
      expect(start.x).toBeLessThan(layout.employment.endX)
      expect(end).toEqual(lane.milestones[0].start)
      const drop = `M${start.x} ${EMPLOYMENT_Y}V${end.y}`
      if (id === "ai") {
        expect(start.x).toBeLessThan(end.x)
        expect(path).toBe(`${drop}H${end.x}`)
      } else {
        expect(start.x).toBe(end.x)
        expect(path).toBe(drop)
      }
      for (const other of layout.routes.filter(({ y }) => y < lane.y)) {
        expect(start.x < other.startX || start.x > other.endX).toBe(true)
      }
    }
  })

  it("keeps AI gaps separate and aligns the last work stops with retirement", () => {
    const ai = route("ai")
    expect(ai.segments.map(({ kind }) => kind)).toEqual([
      "period",
      "gap",
      "period",
      "gap",
      "period",
      "gap",
      "period",
      "gap",
      "period",
    ])
    const gaps = ai.segments.filter(({ kind }) => kind === "gap")
    for (const [index, previous] of ai.milestones.slice(0, -1).entries()) {
      const gap = gaps[index]
      const next = ai.milestones[index + 1]
      expect(previous.end?.x).toBeLessThan(next.start.x)
      expect(gap.path).toBe(`M${previous.end?.x} ${ai.y}H${next.start.x}`)
    }
    expect(ai.endX).toBeCloseTo(layout.employment.endX, 8)
    expect(route("web").endX).toBeCloseTo(layout.employment.endX, 8)
    expect(route("rpa").endX).toBeLessThan(layout.employment.endX)
  })

  it("shows the one-month pilot separately from the May portal start", () => {
    const [pilot, portal] = route("ai").milestones
    expect(portal.span.id).toBe("gridone-automation-portal")
    expect(portal.start.x).toBeCloseTo(expectedX(new Date("2023-05-01")), 8)
    expect(pilot.start.x).toBeCloseTo(expectedX(new Date("2023-03-01")), 8)
    expect(pilot.end?.x).toBeCloseTo(expectedX(new Date("2023-03-31")), 8)
    expect(pilot.label?.period).toBe("23.03")
    expect(portal.start.x).toBeGreaterThan(pilot.end!.x)
    expect(portal.start.y).toBe(pilot.start.y)
    expect(pilot.sharesStationWithNext).toBe(false)
    expect(portal.sharesStationWithNext).toBe(false)
  })

  it("shows all open personal starts on one ongoing line ending at today", () => {
    const personal = route("personal")
    const [first, second, third] = personal.milestones
    for (const { start, span } of personal.milestones) {
      expect(start.x).toBeCloseTo(expectedX(span.start), 8)
      expect(start.y).toBe(personal.y)
    }
    expect(first.start.x).toBeLessThan(second.start.x)
    expect(second.start.x).toBeLessThan(third.start.x)
    expect(first.end).toBeUndefined()
    expect(second.end).toBeUndefined()
    expect(personal.segments).toEqual([
      {
        kind: "ongoing",
        path: `M${first.start.x} ${personal.y}H${layout.nowX}`,
      },
    ])
  })

  it("places all fourteen milestone labels in the plot and staggers close starts", () => {
    const milestones = layout.routes.flatMap((lane) => lane.milestones)
    expect(milestones).toHaveLength(14)
    for (const { span, label } of milestones) {
      if (!label) throw new Error(`Expected visible label for ${span.id}`)
      expect(label.lines.join(" ")).toBe(span.markerLabel ?? span.label)
      expect(label.x).toBeGreaterThan(0)
      expect(label.x).toBeLessThan(PLOT_RIGHT)
      expect(label.y - 12).toBeGreaterThanOrEqual(GRID_TOP)
      expect(label.periodY).toBeLessThanOrEqual(GRID_BOTTOM)
    }

    const personal = route("personal")
    const [first, second, third] = personal.milestones
    expect(third.label?.x).toBeGreaterThan(first.label!.x)
    expect(second.start.x - first.start.x).toBeLessThan(30)
    expect(first.label?.y).toBeLessThan(personal.y)
    expect(second.label?.y).toBeGreaterThan(personal.y)
  })

  it("wraps long project titles without removing words or crowding the date", () => {
    const source = data?.routes.find(({ id }) => id === "web")
    if (!source) throw new Error("Missing web route")
    const homepage = source.spans.find(({ id }) => id === "gridone-homepage")
    const rag = route("ai").milestones.find(
      ({ span }) => span.id === "w-corp-genai-rag"
    )
    if (!homepage || !rag) throw new Error("Missing label test fixtures")
    const { routes } = getCareerTimelineLayout(
      {
        ...data,
        routes: [
          {
            ...source,
            spans: [
              { ...homepage, label: rag.span.label, markerLabel: undefined },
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
