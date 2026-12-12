import { getCareerTimelineData } from "@/features/portfolio/data/career-timeline"

import {
  EMPLOYMENT_Y,
  getCareerTimelineLayout,
  groupCareerRoutes,
} from "./career-timeline-layout"

const width = 500
const height = 117
const scaleX = 0.505
const scaleY = 0.24
const insetX = 35
const insetY = 9
const x = (value: number) => insetX + value * scaleX
const y = (value: number) => insetY + value * scaleY

export const CAREER_OVERVIEW_CHART = {
  width,
  height,
  viewBox: `0 0 ${width} ${height}`,
  routeTransform: `matrix(${scaleX}, 0, 0, ${scaleY}, ${insetX}, ${insetY})`,
  gridTop: 14,
  gridBottom: 114,
  gridColor: "#e4e4e7",
  labelsColor: "#52525b",
  employmentColor: "#475569",
} as const

const routeColors = {
  web: "#1d4ed8",
  ai: "#0f766e",
  rpa: "#a16207",
  publishing: "#be123c",
  personal: "#6d28d9",
}

export function overviewSegmentStyle(kind: "period" | "gap" | "ongoing") {
  return {
    fill: "none",
    strokeWidth: kind === "gap" ? 4 : 9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeDasharray:
      kind === "gap" ? "1 8" : kind === "ongoing" ? "9 6" : undefined,
    opacity: kind === "gap" ? 0.65 : 1,
  }
}

export function getPortfolioCareerOverview(asOf: Date) {
  const data = getCareerTimelineData(asOf)
  if (!data) return null

  const { employment, employmentBranches, nowX, routes, years } =
    getCareerTimelineLayout(data, asOf)
  const overviewRoutes = routes.map((route) => ({
    id: route.id,
    title: route.title,
    number: route.number,
    color: routeColors[route.id],
    y: y(route.y),
    segments: route.segments,
    projects: route.milestones.map(
      ({ span }) => span.markerLabel ?? span.label
    ),
    stations: route.milestones.flatMap(
      ({ start, end, sharesStationWithNext }) =>
        (end && !sharesStationWithNext ? [start, end] : [start]).map(
          (point) => ({
            x: x(point.x),
            y: y(point.y),
          })
        )
    ),
  }))

  return {
    years: years.map(({ year, x: position }) => ({ year, x: x(position) })),
    nowX: x(nowX),
    employment: {
      label: employment.label,
      period: employment.periodLabel,
      active: !employment.end,
      start: x(employment.startX),
      end: x(employment.endX),
      y: y(EMPLOYMENT_Y),
    },
    routes: overviewRoutes,
    employmentBranches: employmentBranches.map(({ id, path }) => ({
      id,
      path,
      color: routeColors[id],
    })),
    ...groupCareerRoutes(overviewRoutes),
  }
}

export type PortfolioCareerOverview = NonNullable<
  ReturnType<typeof getPortfolioCareerOverview>
>
