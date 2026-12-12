import { cn } from "@/lib/utils"

import {
  TIMELINE_WIDTH,
  type getCareerTimelineLayout,
} from "./career-timeline-layout"

type TimelineLayout = ReturnType<typeof getCareerTimelineLayout>
type Route = TimelineLayout["routes"][number]

export const ROUTE_COLORS = {
  employment: "text-slate-600 dark:text-slate-300",
  web: "text-blue-700 dark:text-blue-300",
  ai: "text-teal-700 dark:text-teal-300",
  rpa: "text-amber-700 dark:text-amber-300",
  publishing: "text-rose-700 dark:text-rose-300",
  personal: "text-violet-700 dark:text-violet-300",
}

export function CareerDurationComparison({
  route,
  years,
  nowX,
}: {
  route: Route
  years: TimelineLayout["years"]
  nowX: number
}) {
  return (
    <div className="mt-3">
      <div
        aria-hidden
        className="relative h-4 font-mono text-[10px] text-muted-foreground"
      >
        {years.map(({ year, x }) => (
          <span
            key={year}
            className="absolute -translate-x-1/2 tabular-nums"
            style={{ left: (x / TIMELINE_WIDTH) * 100 + "%" }}
          >
            <span className="sm:hidden">{String(year).slice(2)}</span>
            <span className="hidden sm:inline">{year}</span>
          </span>
        ))}
      </div>
      <ul
        className="divide-y divide-line"
        role="list"
        aria-label="프로젝트별 참여 기간"
      >
        {route.milestones.map(({ span, start, end }) => (
          <li key={span.id} className="py-2" data-timeline-duration={span.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
              <span className="min-w-0 text-sm wrap-anywhere">
                {span.label}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {span.periodLabel}
              </span>
            </div>
            <svg
              aria-hidden
              className={cn("mt-1 block h-3 w-full", ROUTE_COLORS[route.id])}
              viewBox={"0 0 " + TIMELINE_WIDTH + " 12"}
              preserveAspectRatio="none"
            >
              <line
                x1={years[0].x}
                x2={TIMELINE_WIDTH}
                y1={6}
                y2={6}
                className="stroke-line"
                vectorEffect="non-scaling-stroke"
              />
              {years.map(({ year, x }) => (
                <line
                  key={year}
                  x1={x}
                  x2={x}
                  y1={1}
                  y2={11}
                  className="stroke-line"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <line
                data-timeline-duration-bar
                x1={start.x}
                x2={Math.max(start.x, end?.x ?? nowX)}
                y1={6}
                y2={6}
                stroke="currentColor"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray={end ? undefined : "4 3"}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  )
}
