"use client"

import type { ComponentPropsWithRef, ReactNode } from "react"
import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react"
import ScrollContainer from "react-indiana-drag-scroll"

import { cn } from "@/lib/utils"

import {
  CareerDurationComparison,
  ROUTE_COLORS,
} from "./career-duration-comparison"
import {
  EMPLOYMENT_GROUP_BOTTOM,
  EMPLOYMENT_Y,
  getCareerTimelineLayout,
  getRouteScrollLeft,
  GRID_BOTTOM,
  GRID_TOP,
  groupCareerRoutes,
  TIMELINE_HEIGHT,
  TIMELINE_WIDTH,
  TITLE_LINE_HEIGHT,
} from "./career-timeline-layout"
import type { CareerTimelineData } from "./career-timeline-layout"

const ROUTE_KEY_INSET = 13

type TimelineLayout = ReturnType<typeof getCareerTimelineLayout>
type Route = TimelineLayout["routes"][number]

function subscribeToToday(notify: () => void) {
  const dayMs = 86_400_000
  let timer: number
  function refresh() {
    window.clearTimeout(timer)
    // getToday uses UTC, so its snapshot changes at UTC midnight.
    timer = window.setTimeout(refresh, dayMs - (Date.now() % dayMs))
    notify()
  }
  refresh()
  window.addEventListener("focus", refresh)
  return () => {
    window.clearTimeout(timer)
    window.removeEventListener("focus", refresh)
  }
}

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

export function CareerTimeline({
  data,
  serverDay,
}: {
  data: CareerTimelineData
  serverDay: string
}) {
  const id = useId()
  const detailsId = `${id}-details`
  const scrollRef = useRef<HTMLElement>(null)
  const [selectedId, setSelectedId] = useState<Route["id"] | null>(null)
  const today = useSyncExternalStore(
    subscribeToToday,
    getToday,
    () => serverDay
  )
  const { years, routes, employment, employmentBranches, nowX } = useMemo(
    () => getCareerTimelineLayout(data, new Date(today)),
    [data, today]
  )
  const { startX, endX, end, label, periodLabel, duration } = employment
  const selected = routes.find((route) => route.id === selectedId)
  const chartRoutes = selected
    ? [...routes.filter((route) => route !== selected), selected]
    : routes
  const { employmentRoutes, personalRoutes } = groupCareerRoutes(routes)

  function selectRoute(route: Route) {
    const nextId = selectedId === route.id ? null : route.id
    setSelectedId(nextId)

    const viewport = scrollRef.current
    if (!nextId || !viewport) return

    const branch = employmentBranches.find(({ id }) => id === route.id)
    const left = getRouteScrollLeft(
      { startX: branch?.start.x ?? route.startX, endX: route.endX },
      viewport
    )
    if (left !== viewport.scrollLeft) {
      viewport.scrollTo({
        left,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      })
    }
  }

  function renderRouteKey(route: Route, minHeight?: number) {
    return (
      <RouteKey
        key={route.id}
        number={route.number}
        label={route.title}
        period={route.periodLabel}
        color={ROUTE_COLORS[route.id]}
        minHeight={minHeight}
        selection={{
          id: route.id,
          active: selected === route,
          detailsId,
          onSelect: () => selectRoute(route),
        }}
      />
    )
  }

  return (
    <figure
      className="border-b border-line py-4"
      aria-labelledby={`${id}-heading`}
    >
      <figcaption className="px-4">
        <h3 id={`${id}-heading`} className="text-base font-medium">
          경력 노선도
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          가는 분기선은 소속을, 굵은 선은 참여 기간을 보여줘요. 시간축을 좌우로
          살펴볼 수 있어요.
        </p>
      </figcaption>

      <div className="mt-1 grid grid-cols-[minmax(0,1fr)_8rem] sm:grid-cols-[minmax(0,1fr)_10rem]">
        <ScrollContainer
          component={TimelineScrollRegion}
          innerRef={scrollRef}
          horizontal
          vertical={false}
          hideScrollbars={false}
          nativeMobileScroll
          className="min-w-0 cursor-grab overflow-x-auto overflow-y-hidden overscroll-x-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          draggingClassName="cursor-grabbing select-none"
        >
          <svg
            viewBox={`0 0 ${TIMELINE_WIDTH} ${TIMELINE_HEIGHT}`}
            width={TIMELINE_WIDTH}
            height={TIMELINE_HEIGHT}
            role="img"
            aria-labelledby={`${id}-title ${id}-description`}
            className="block max-w-none font-sans"
          >
            <title id={`${id}-title`}>프론트엔드 경력 노선도</title>
            <desc id={`${id}-description`}>
              그리드원 재직 아래에 사내 업무 노선을 묶고, 개인·오픈소스 노선은
              따로 표시해요. 가는 분기선은 소속을 표시하며 참여 기간이 아니에요.
              노선을 선택하면 해당 프로젝트의 참여 기간을 확인할 수 있어요.
            </desc>

            <g className="stroke-line">
              {years.map(({ year, x }) => (
                <line key={year} x1={x} x2={x} y1={GRID_TOP} y2={GRID_BOTTOM} />
              ))}
            </g>
            <g
              className="fill-muted-foreground font-mono text-[10px] tabular-nums"
              textAnchor="middle"
            >
              {years.map(({ year, x }) => (
                <text key={year} x={x} y={GRID_BOTTOM + 15}>
                  {year}
                </text>
              ))}
            </g>

            <line
              data-timeline-now={today}
              x1={nowX}
              x2={nowX}
              y1={GRID_TOP}
              y2={GRID_BOTTOM}
              className="stroke-muted-foreground/65"
              strokeDasharray="4 4"
            />
            <text
              x={nowX}
              y={GRID_TOP - 9}
              textAnchor="middle"
              className="fill-muted-foreground font-mono text-[10px]"
            >
              현재 · {today.slice(0, 7).replace("-", ".")}
            </text>

            <g className="stroke-muted-foreground/35" aria-hidden="true">
              {routes.map((route) => (
                <line
                  key={route.id}
                  opacity={selected && selected !== route ? 0.3 : 1}
                  x1={route.endX + 7}
                  x2={TIMELINE_WIDTH}
                  y1={route.y}
                  y2={route.y}
                />
              ))}
              <line
                opacity={selected ? 0.3 : 1}
                x1={endX + 7}
                x2={TIMELINE_WIDTH}
                y1={EMPLOYMENT_Y}
                y2={EMPLOYMENT_Y}
              />
            </g>

            <g aria-hidden>
              {employmentBranches.map((branch) => (
                <path
                  key={branch.id}
                  data-timeline-branch={branch.id}
                  d={branch.path}
                  className={ROUTE_COLORS[branch.id]}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  opacity={selected && selected.id !== branch.id ? 0.18 : 0.55}
                />
              ))}
            </g>

            <g
              className={cn(
                ROUTE_COLORS.employment,
                "motion-safe:transition-opacity",
                selected?.id === "personal" && "opacity-25"
              )}
              data-timeline-employment
              data-start={startX}
              data-end={endX}
            >
              <line
                x1={startX}
                x2={endX}
                y1={EMPLOYMENT_Y}
                y2={EMPLOYMENT_Y}
                stroke="currentColor"
                strokeWidth={3.8}
                strokeLinecap="round"
                strokeDasharray={end ? undefined : "6 4"}
              />
              <Station x={startX} y={EMPLOYMENT_Y} label={`${label} 시작`} />
              {end && (
                <Station x={endX} y={EMPLOYMENT_Y} label={`${label} 종료`} />
              )}
            </g>

            {chartRoutes.map((route) => (
              <g
                key={route.id}
                className={cn(
                  ROUTE_COLORS[route.id],
                  "motion-safe:transition-opacity",
                  selected && selected !== route && "opacity-25"
                )}
                data-timeline-route={route.id}
                data-selected={selected === route}
              >
                {route.segments.map(({ path, kind }, index) => (
                  <path
                    key={index}
                    d={path}
                    data-timeline-segment={kind}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={kind === "gap" ? 1.5 : 3.8}
                    strokeDasharray={
                      kind === "gap"
                        ? "1 5"
                        : kind === "ongoing"
                          ? "6 4"
                          : undefined
                    }
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={kind === "gap" ? 0.66 : 1}
                  />
                ))}
                {route.milestones.map(
                  ({
                    span,
                    start,
                    end,
                    sharesStationWithNext,
                    anchor,
                    label,
                  }) => (
                    <g key={span.id} data-timeline-project={span.id}>
                      <Station
                        {...start}
                        label={`${span.label} · ${span.periodLabel}`}
                      />
                      {end && !sharesStationWithNext && (
                        <Station
                          {...end}
                          label={`${span.label} 종료 · ${span.periodLabel}`}
                        />
                      )}
                      {label && (
                        <g data-timeline-label>
                          {Math.abs(label.x - anchor.x) > 12 && (
                            <line
                              x1={anchor.x}
                              x2={label.x}
                              y1={anchor.y}
                              y2={
                                label.above ? label.periodY + 3 : label.y - 12
                              }
                              className="stroke-muted-foreground/40"
                              aria-hidden="true"
                            />
                          )}
                          {label.lines.map((line, index) => (
                            <text
                              key={index}
                              x={label.x}
                              y={label.y + index * TITLE_LINE_HEIGHT}
                              textAnchor="middle"
                              className="fill-foreground text-[12px]"
                            >
                              {line}
                            </text>
                          ))}
                          <text
                            x={label.x}
                            y={label.periodY}
                            textAnchor="middle"
                            className="fill-muted-foreground font-mono text-[10px]"
                          >
                            {label.period}
                          </text>
                        </g>
                      )}
                    </g>
                  )
                )}
              </g>
            ))}
          </svg>
        </ScrollContainer>

        <ul
          aria-label="노선 목록"
          data-timeline-legend
          className="bg-background"
          style={{ paddingTop: EMPLOYMENT_Y - ROUTE_KEY_INSET }}
          role="list"
        >
          <RouteKey
            label={label}
            period={periodLabel}
            detail={`재직 · ${duration}`}
            color={ROUTE_COLORS.employment}
            minHeight={
              (employmentRoutes[0]?.y ??
                EMPLOYMENT_GROUP_BOTTOM + ROUTE_KEY_INSET) - EMPLOYMENT_Y
            }
            isEmployment
          >
            <ul
              role="list"
              aria-label={`${label} 재직 중 업무`}
              className="pl-3.25"
            >
              {employmentRoutes.map((route, index) =>
                renderRouteKey(
                  route,
                  (employmentRoutes[index + 1]?.y ??
                    EMPLOYMENT_GROUP_BOTTOM + ROUTE_KEY_INSET) - route.y
                )
              )}
            </ul>
          </RouteKey>
          {personalRoutes.map((route) => (
            <li
              key={route.id}
              style={{
                paddingTop: Math.max(
                  0,
                  route.y - ROUTE_KEY_INSET - EMPLOYMENT_GROUP_BOTTOM
                ),
              }}
            >
              <ul role="list" aria-label="개인 프로젝트">
                {renderRouteKey(route)}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div
        id={detailsId}
        data-timeline-route-detail={selected?.id}
        className="mx-4 mt-3 border-t border-line pt-3"
      >
        <span className="sr-only" aria-live="polite">
          {selected?.title}
        </span>
        {selected ? (
          <>
            <h4 className="text-sm font-semibold">{selected.title}</h4>
            <p className="mt-1 text-sm/relaxed text-muted-foreground">
              {selected.summary}
            </p>
            <CareerDurationComparison
              route={selected}
              years={years}
              nowX={nowX}
            />
          </>
        ) : (
          <p className="text-xs text-muted-foreground">
            오른쪽 노선을 선택하면 해당 프로젝트의 참여 기간을 볼 수 있어요.
          </p>
        )}
      </div>

      <ul className="sr-only" aria-label="노선별 프로젝트 기간">
        <li>
          {label}: {periodLabel}
          {duration ? ` · ${duration}` : ""}
        </li>
        {routes.map((route) => (
          <li key={route.id}>
            {route.title}
            <ul>
              {route.milestones.map(({ span }) => (
                <li key={span.id}>
                  {span.label}: {span.periodLabel}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </figure>
  )
}

function TimelineScrollRegion(props: ComponentPropsWithRef<"div">) {
  return (
    <div
      {...props}
      role="region"
      aria-label="가로로 읽는 경력 노선도"
      tabIndex={0}
      data-timeline-viewport
    />
  )
}

function Station({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={4.2}
      fill="var(--background)"
      stroke="currentColor"
      strokeWidth={2}
    >
      <title>{label}</title>
    </circle>
  )
}

function RouteKey({
  number,
  minHeight,
  label,
  period,
  detail,
  color,
  selection,
  children,
  isEmployment,
}: {
  number?: string
  minHeight?: number
  label: string
  period: string
  detail?: string
  color: string
  children?: ReactNode
  isEmployment?: boolean
  selection?: {
    id: string
    active: boolean
    detailsId: string
    onSelect: () => void
  }
}) {
  const compactPeriod = period.replace(/\b\d{2}(?=\d{2}\.)/g, "")
  const keyClassName =
    "flex w-full items-start gap-1.5 px-1 py-1 text-left sm:px-2"
  const content = (
    <>
      <span
        className={cn(
          "relative grid size-[18px] shrink-0 place-items-center",
          color
        )}
        aria-hidden
      >
        <span
          className={cn(
            "rounded-full bg-current",
            number ? "size-full" : "size-1.5"
          )}
          data-timeline-employer-dot={isEmployment || undefined}
        />
        {number && (
          <span className="absolute font-mono text-[9px] font-semibold text-white dark:text-zinc-950">
            {number}
          </span>
        )}
      </span>
      <div className="min-w-0">
        <p className="text-xs leading-4 font-semibold break-keep">{label}</p>
        <p className="font-mono text-[10px] leading-3.5 break-keep text-muted-foreground">
          {compactPeriod === period ? (
            period
          ) : (
            <>
              <span className="sm:hidden">{compactPeriod}</span>
              <span className="hidden sm:inline">{period}</span>
            </>
          )}
        </p>
        {detail && (
          <p className="text-[10px] leading-3.5 text-muted-foreground">
            {detail}
          </p>
        )}
      </div>
    </>
  )

  return (
    <li className="px-1" data-timeline-employer={isEmployment || undefined}>
      {selection ? (
        <button
          type="button"
          data-timeline-route-button={selection.id}
          aria-pressed={selection.active}
          aria-controls={selection.detailsId}
          onClick={selection.onSelect}
          style={{ minHeight }}
          className={cn(
            keyClassName,
            "cursor-pointer rounded-md hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:bg-muted"
          )}
        >
          {content}
        </button>
      ) : (
        <div className={keyClassName} style={{ minHeight }}>
          {content}
        </div>
      )}
      {children}
    </li>
  )
}
