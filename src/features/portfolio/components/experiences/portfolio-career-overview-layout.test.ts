import { describe, expect, it } from "vitest"

import {
  CAREER_OVERVIEW_CHART,
  getPortfolioCareerOverview,
} from "./portfolio-career-overview-layout"

const overview = getPortfolioCareerOverview(new Date("2026-12-10T00:00:00Z"))!

describe("portfolio career overview", () => {
  it("places the four work routes between the employment and personal tracks", () => {
    expect(overview.employmentRoutes.map(({ id }) => id)).toEqual([
      "rpa",
      "publishing",
      "web",
      "ai",
    ])
    expect(overview.personalRoutes.map(({ id }) => id)).toEqual(["personal"])
    expect(overview.employment.y).toBeGreaterThan(CAREER_OVERVIEW_CHART.gridTop)
    for (const route of overview.employmentRoutes) {
      expect(route.y).toBeGreaterThan(overview.employment.y)
      expect(route.y).toBeLessThan(overview.personalRoutes[0].y)
    }
  })

  it("draws employer branches only for the four work routes", () => {
    expect(overview.employmentBranches.map(({ id }) => id)).toEqual(
      overview.employmentRoutes.map(({ id }) => id)
    )
    expect(
      overview.employmentBranches.every(({ path }) =>
        /^M[^A-Za-z]+V[^A-Za-z]+(?:H[^A-Za-z]+)?$/.test(path)
      )
    ).toBe(true)
  })

  it("shows all five routes and their projects without filtering", () => {
    expect(
      overview.routes.map(({ id, projects }) => ({ id, projects }))
    ).toEqual([
      { id: "rpa", projects: ["기술보증기금", "한국기업데이터"] },
      { id: "publishing", projects: ["농협은행", "교보생명"] },
      { id: "web", projects: ["OCR Viewer", "그리드원"] },
      {
        id: "ai",
        projects: [
          "국회 파일럿",
          "Automation Portal",
          "한국수자원공사",
          "한국지역난방공사",
          "한국가스기술공사",
        ],
      },
      { id: "personal", projects: ["krdscn/ui", "smlee.info", "Daymark"] },
    ])
  })

  it("keeps dates and stations within the static chart with work ending before today", () => {
    expect(overview.years.map(({ year }) => year)).toEqual([
      2020, 2021, 2022, 2023, 2024, 2025, 2026,
    ])
    expect(overview.employment).toMatchObject({
      period: "2020.03–2026.08",
      active: false,
    })
    expect(overview.employment.end).toBeLessThan(overview.nowX)
    for (const route of overview.routes) {
      for (const station of route.stations) {
        expect(station.x).toBeGreaterThan(0)
        expect(station.x).toBeLessThan(CAREER_OVERVIEW_CHART.width)
        expect(station.y).toBeGreaterThan(CAREER_OVERVIEW_CHART.gridTop)
        expect(station.y).toBeLessThan(CAREER_OVERVIEW_CHART.gridBottom)
        if (route.id !== "personal")
          expect(station.x).toBeLessThanOrEqual(overview.employment.end)
      }
    }
    expect(
      overview.routes
        .find(({ id }) => id === "personal")
        ?.segments.some(({ kind }) => kind === "ongoing")
    ).toBe(true)
  })
})
