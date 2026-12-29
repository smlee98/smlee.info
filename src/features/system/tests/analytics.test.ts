import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { AreaChart, chartTicks } from "@/components/ui/chart"
import Analytics, {
  analyticsPeriods,
  analyticsSummary,
  closestPeriodPoint,
} from "@/features/system/blocks/analytics"
import { comparePeriods } from "@/features/system/blocks/comparison"
import { GoalProgress } from "@/features/system/blocks/goal"

describe("period and goal boundaries", () => {
  it("aligns unequal periods by day number without filling missing days with zeros", () => {
    const rows = comparePeriods(
      { "2026-12-31": 0, "2027-01-02": 5, "2026-12-22": 11 },
      { from: new Date(2026, 11, 31), to: new Date(2027, 0, 2) },
      { from: new Date(2026, 11, 22), to: new Date(2026, 11, 22) }
    )
    expect(rows).toEqual([
      { label: "12.31 / 12.22", current: 0, previous: 11 },
      { label: "01.01 / —", current: null, previous: null },
      { label: "01.02 / —", current: 5, previous: null },
    ])
  })

  it("keeps an over-target result but never overfills the track or divides by zero", () => {
    const render = (goal: number) =>
      renderToStaticMarkup(createElement(GoalProgress, { goal, current: 120 }))
    expect(render(100)).toContain("120%")
    expect(render(100)).toMatch(/<meter[^>]+max="100"[^>]+value="100"/)
    expect(render(0)).not.toMatch(/Infinity|NaN|<meter/)
  })
})

describe("cartesian scales", () => {
  it.each([
    [0, 68, "명", [0, 20, 40, 60, 80]],
    [0, 3, "건", [0, 1, 2, 3]],
    [-3, 0, "회", [-3, -2, -1, 0]],
    [0, 0, "명", [0, 1]],
    [0, 0.68, "%", [0, 0.2, 0.4, 0.6, 0.8]],
    [-0.08, 0.07, "$", [-0.1, -0.05, 0, 0.05, 0.1]],
    [0, 8133, "원", [0, 2500, 5000, 7500, 10000]],
  ] as const)(
    "covers %s…%s%s with distinct round ticks",
    (min, max, unit, expected) => {
      expect(chartTicks(min, max, unit)).toEqual(expected)
    }
  )

  it("covers both signs without repeated counts, even for tiny series", () => {
    for (const low of [0, -1, -9, -8000]) {
      for (const high of [0, 1, 2, 4, 7, 10, 11, 1021, 7000000]) {
        const ticks = chartTicks(low, high, "명")
        expect(ticks[0]).toBeLessThanOrEqual(low)
        expect(ticks.at(-1)!).toBeGreaterThanOrEqual(high)
        expect(ticks).toContain(0)
        expect(ticks.every(Number.isInteger)).toBe(true)
        expect(ticks).toEqual([...new Set(ticks)].sort((a, b) => a - b))
      }
    }
  })

  it("shortens the x axis only, not the active point or underlying table", () => {
    const html = renderToStaticMarkup(
      createElement(AreaChart, {
        data: [{ label: "12.17–12.23", rate: 0.071 }],
        series: [{ key: "rate", label: "전환율" }],
        title: "가입",
        unit: "%",
        defaultActive: 0,
        formatAxisLabel: (label) => label.slice(0, 5),
      })
    )
    expect(html).toContain(">12.17</text>")
    expect(html.match(/12\.17–12\.23/g)).toHaveLength(2)
    expect(html.match(/0\.071%/g)).toHaveLength(2)
    expect(html).not.toMatch(/NaN|Infinity/)
  })
})

describe("activity report", () => {
  const [week, month] = analyticsPeriods
  it("derives week and month from the same data as the chart", () => {
    const summary = analyticsSummary(week.points, "signups")
    expect(summary).toEqual({
      total: 344,
      peak: { label: "12.22", value: 68 },
      missing: 0,
    })
    expect(month.points.at(-1)?.signups).toBe(summary.total)
    expect(analyticsSummary(month.points, "signups").total).toBe(1158)
    expect(analyticsSummary(week.points, "visits").total).toBe(8133)
    expect(analyticsSummary(month.points, "visits").total).toBe(26410)
  })
  it("keeps a confirmed date when zooming out and clamps to the nearest available point", () => {
    const selected = week.points[5]
    expect(closestPeriodPoint(month.points, selected, "signups")).toBe(3)
    expect(closestPeriodPoint(week.points, selected, "signups")).toBe(5)
    expect(closestPeriodPoint(week.points, month.points[0], "signups")).toBe(0)
    expect(
      closestPeriodPoint([{ ...selected, signups: null }], selected, "signups")
    ).toBeUndefined()
  })
  it("never treats absent values as people or divides by zero", () => {
    const zero = { ...week.points[0], visits: 0 }
    const gap = { ...week.points[1], visits: null }
    expect(analyticsSummary([gap], "visits").total).toBeNull()
    expect(analyticsSummary([gap, zero], "visits")).toEqual({
      total: 0,
      peak: { label: zero.label, value: 0 },
      missing: 1,
    })
    for (const points of [[], [gap], [zero], [week.points[0]]]) {
      const html = renderToStaticMarkup(
        createElement<NonNullable<Parameters<typeof Analytics>[0]>>(Analytics, {
          periods: [
            { ...week, points, previous: { ...week.previous, visits: 0 } },
          ],
        })
      )
      expect(html).not.toMatch(/NaN|Infinity/)
      expect(html.includes("집계 없음")).toBe(
        !points.length || points[0] === gap
      )
      expect(html).not.toContain("이전 기간 대비")
    }
  })
})
