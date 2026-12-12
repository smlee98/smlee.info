import type { ElementType, PropsWithChildren } from "react"

import {
  CAREER_OVERVIEW_CHART as chart,
  overviewSegmentStyle,
  type PortfolioCareerOverview,
} from "./portfolio-career-overview-layout"

const webPrimitives = {
  Line: "line",
  Circle: "circle",
  Path: "path",
  Group: "g",
} as const

export type CareerOverviewPrimitives = {
  Line: ElementType<{
    x1: number
    x2: number
    y1: number
    y2: number
    stroke: string
    strokeWidth?: number
    strokeLinecap?: "round"
    strokeDasharray?: string
  }>
  Circle: ElementType<{
    cx: number
    cy: number
    r: number
    fill: string
    stroke: string
    strokeWidth: number
  }>
  Path: ElementType<
    ReturnType<typeof overviewSegmentStyle> & { d: string; stroke: string }
  >
  Group: ElementType<PropsWithChildren<{ transform: string }>>
}

export function CareerOverviewDrawing({
  overview,
  primitives = webPrimitives,
}: {
  overview: PortfolioCareerOverview
  primitives?: CareerOverviewPrimitives
}) {
  const { Line, Circle, Path, Group } = primitives
  const { employment, employmentBranches, nowX, routes, years } = overview

  return (
    <>
      {years.map(({ year, x }) => (
        <Line
          key={year}
          x1={x}
          x2={x}
          y1={chart.gridTop}
          y2={chart.gridBottom}
          stroke={chart.gridColor}
        />
      ))}
      <Line
        x1={nowX}
        x2={nowX}
        y1={chart.gridTop}
        y2={chart.gridBottom}
        stroke={chart.labelsColor}
        strokeDasharray="2 3"
      />
      <Line
        x1={employment.start}
        x2={employment.end}
        y1={employment.y}
        y2={employment.y}
        stroke={chart.employmentColor}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={employment.active ? "5 3" : undefined}
      />
      <Group transform={chart.routeTransform}>
        {employmentBranches.map(({ id, path, color }) => (
          <Path
            key={id}
            d={path}
            stroke={color}
            {...overviewSegmentStyle("period")}
            strokeWidth={3.5}
            opacity={0.55}
          />
        ))}
        {routes.flatMap(({ id, color, segments }) =>
          segments.map(({ path, kind }, i) => (
            <Path
              key={`${id}-${i}`}
              d={path}
              stroke={color}
              {...overviewSegmentStyle(kind)}
            />
          ))
        )}
      </Group>
      {[employment.start, ...(employment.active ? [] : [employment.end])].map(
        (x) => (
          <Circle
            key={x}
            cx={x}
            cy={employment.y}
            r={2.5}
            fill="white"
            stroke={chart.employmentColor}
            strokeWidth={1.35}
          />
        )
      )}
      {routes.flatMap(({ id, color, stations }) =>
        stations.map(({ x, y }, i) => (
          <Circle
            key={`${id}-${i}`}
            cx={x}
            cy={y}
            r={2.15}
            fill="white"
            stroke={color}
            strokeWidth={1.25}
          />
        ))
      )}
    </>
  )
}
