"use client"

import type { ComponentPropsWithRef } from "react"
import { useId, useRef, useState, useSyncExternalStore } from "react"
import ScrollContainer from "react-indiana-drag-scroll"

import { cn } from "@/lib/utils"

import {
  EMPLOYMENT_Y,
  getCareerTimelineLayout,
  getRouteScrollLeft,
  GRID_BOTTOM,
  GRID_TOP,
  TIMELINE_HEIGHT,
  TIMELINE_WIDTH,
  TITLE_LINE_HEIGHT,
} from "./career-timeline-layout"
import type { CareerTimelineData } from "./career-timeline-layout"

const ROUTE_COLORS = {
  employment: "text-slate-600 dark:text-slate-300",
  web: "text-blue-700 dark:text-blue-300",
  ai: "text-teal-700 dark:text-teal-300",
  rpa: "text-amber-700 dark:text-amber-300",
  personal: "text-violet-700 dark:text-violet-300",
}

const ROUTE_KEY_INSET = 13

function subscribeToToday(notify: () => void) {
  const timer = window.setInterval(notify, 60_000)
  window.addEventListener("focus", notify)
  return () => {
    window.clearInterval(timer)
    window.removeEventListener("focus", notify)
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
  const [selectedId, setSelectedId] = useState<
    CareerTimelineData["routes"][number]["id"] | null
  >(null)
  const today = useSyncExternalStore(
    subscribeToToday,
    getToday,
    () => serverDay
  )
  const { years, routes, employment, nowX } = getCareerTimelineLayout(
    data,
    new Date(today)
  )
  const { startX, endX, start, end, label, periodLabel, duration } = employment
  const selected = routes.find((route) => route.id === selectedId)
  const chartRoutes = selected
    ? [...routes.filter((route) => route !== selected), selected]
    : routes

  function selectRoute(route: (typeof routes)[number]) {
    const nextId = selectedId === route.id ? null : route.id
    setSelectedId(nextId)

    const viewport = scrollRef.current
    if (!nextId || !viewport) return

    const left = getRouteScrollLeft(route, viewport)
    if (left !== viewport.scrollLeft) {
      viewport.scrollTo({
        left,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      })
    }
  }

  const routeKeys = [
    ...routes.map((route) => ({
      id: route.id,
      number: route.number,
      y: route.y,
      label: route.title,
      period: route.periodLabel,
      color: ROUTE_COLORS[route.id],
      selection: {
        id: route.id,
        active: selected === route,
        detailsId,
        onSelect: () => selectRoute(route),
      },
    })),
    {
      id: "employment",
      y: EMPLOYMENT_Y,
      label,
      period: periodLabel,
      detail: duration,
      color: ROUTE_COLORS.employment,
    },
  ].sort((a, b) => a.y - b.y)

  return (
    <figure
      className="border-b border-line py-4"
      aria-labelledby={`${id}-heading`}
    >
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 px-4">
        <h3 id={`${id}-heading`} className="text-base font-medium">
          경력 노선도
        </h3>
        <p className="text-xs text-muted-foreground">
          시간축을 드래그하거나 좌우로 스크롤할 수 있어요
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
              재직 기간을 중심으로 업무 프로젝트가 분기하고, 개인 프로젝트는
              별도의 노선으로 이어져요. 회색 안내선은 작업 기간을 나타내지
              않아요. 각 프로젝트의 기간은 아래 목록에서도 확인할 수 있어요.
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

            <g
              className={cn(
                ROUTE_COLORS.employment,
                "motion-safe:transition-opacity",
                selected && "opacity-25"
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
              <text
                x={startX}
                y={EMPLOYMENT_Y + 20}
                className="fill-muted-foreground text-[11px]"
              >
                입사 · {start.toISOString().slice(0, 7).replace("-", ".")}
              </text>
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
                {route.milestones.map(({ span, start, end, anchor, label }) => (
                  <g key={span.id} data-timeline-project={span.id}>
                    <Station
                      {...start}
                      label={`${span.label} · ${span.periodLabel}`}
                    />
                    {end && (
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
                            y2={label.above ? label.periodY + 3 : label.y - 12}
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
                ))}
              </g>
            ))}
          </svg>
        </ScrollContainer>

        <ul
          aria-label="노선 목록"
          data-timeline-legend
          className="border-l border-line bg-background"
          style={{ paddingTop: routeKeys[0].y - ROUTE_KEY_INSET }}
          role="list"
        >
          {routeKeys.map(({ id, ...route }, index) => (
            <RouteKey
              key={id}
              {...route}
              minHeight={
                routeKeys[index + 1] && routeKeys[index + 1].y - route.y
              }
            />
          ))}
        </ul>
      </div>

      <div
        id={detailsId}
        data-timeline-route-detail={selected?.id}
        aria-live="polite"
        className="mx-4 mt-3 border-t border-line pt-3"
      >
        {selected ? (
          <>
            <h4 className="text-sm font-semibold">{selected.title}</h4>
            <p className="mt-1 text-sm/relaxed text-muted-foreground">
              {selected.summary}
            </p>
            <ul className="mt-2 divide-y divide-line" role="list">
              {selected.milestones.map(({ span }) => (
                <li
                  key={span.id}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2"
                >
                  <span className="text-sm">{span.label}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {span.periodLabel}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-xs text-muted-foreground">
            오른쪽 노선을 선택하면 관련 경력과 프로젝트를 볼 수 있어요.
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
}: {
  number?: string
  minHeight?: number
  label: string
  period: string
  detail?: string
  color: string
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
    <li className="px-1" style={{ minHeight }}>
      {selection ? (
        <button
          type="button"
          data-timeline-route-button={selection.id}
          aria-pressed={selection.active}
          aria-controls={selection.detailsId}
          onClick={selection.onSelect}
          className={cn(
            keyClassName,
            "cursor-pointer rounded-md hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:bg-muted"
          )}
        >
          {content}
        </button>
      ) : (
        <div className={keyClassName}>{content}</div>
      )}
    </li>
  )
}
