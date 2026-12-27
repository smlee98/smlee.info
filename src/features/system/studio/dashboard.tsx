"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowRight,
  ChartSpline,
  Check,
  ChevronDown,
  ChevronRight,
  Table2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { AreaChart } from "@/components/ui/chart"
import { NumberValue, TrendChip } from "@/components/ui/number-value"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { GoalProgress } from "../blocks/goal"
import { taskProgress } from "../blocks/tasks"
import { dailyTrend, dayName, metrics, shortDate, type Indicator } from "./data"
import { laneName } from "./model"
import type { Studio } from "./use-studio"

const number = new Intl.NumberFormat("ko-KR")
const count = (value: number | null) =>
  value === null ? "미집계" : number.format(value) + "명"

export function Dashboard({ studio }: { studio: Studio }) {
  const { period, metric, day, navigate, go, state } = studio
  const trend = dailyTrend(period, metric)
  const { points, peak, total, ratio, previous, goal } = trend
  const index = points.findIndex((p) => p.date === day)
  const chosen = points[index]
  const highest = points.find((p) => p.label === peak?.label)
  const [table, showTable] = useState(false)
  const [width, setWidth] = useState(292)
  const dateChoice = useRef<HTMLButtonElement>(null)
  const plot = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!plot.current) return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(216, Math.round(entry.contentRect.width / 1.4)))
    )
    observer.observe(plot.current)
    return () => observer.disconnect()
  }, [])
  const name = metrics[metric]
  const related = state.tasks.filter((t) => t.day === day)
  const { remaining } = taskProgress(
    state.tasks
      .filter((t) => t.id === state.document.taskId)
      .map((t) => ({ done: t.lane === "done" }))
  )
  const selectDay = (date: string) => go({ day: date })
  const openDay = () =>
    navigate("kanban", {
      day,
      scope: null,
      filter: null,
      lane: related[0]?.lane ?? null,
    })
  return (
    <div className="grid min-w-0 @min-[46rem]/studio:grid-cols-[minmax(0,2fr)_minmax(15rem,1fr)]">
      <section
        aria-label="활동 요약"
        className="min-w-0 p-4 @min-[34rem]/studio:p-6 @min-[58rem]/studio:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="분석 지표"
            className="-ms-2 flex items-center gap-0.5"
          >
            {(Object.keys(metrics) as Indicator[]).map((key) => (
              <Button
                key={key}
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-lg px-2.5 font-semibold text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
                aria-pressed={metric === key}
                onClick={() => go({ metric: key })}
              >
                {metrics[key]}
              </Button>
            ))}
          </div>
          <Select
            value={period}
            onValueChange={(value) => {
              const first = dailyTrend(
                value === "recent" ? "recent" : "week",
                metric
              ).points[0].date
              go({ period: value, day: day < first ? first : day })
            }}
          >
            <SelectTrigger
              size="sm"
              aria-label="조회 기간"
              className="gap-1 border-0 bg-transparent px-1 text-[13px] text-muted-foreground shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              <SelectItem value="week">최근 7일</SelectItem>
              <SelectItem value="recent">최근 3일</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div
          className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1"
          aria-live="polite"
          aria-atomic
        >
          <h2 className="text-[2.625rem]/[1.12] font-semibold tracking-[-.055em] tabular-nums">
            <span className="sr-only">{name} 합계 </span>
            {total === null ? (
              "미집계"
            ) : (
              <>
                <NumberValue value={total} />
                <span className="ms-1 text-[.58em] font-medium tracking-tight">
                  명
                </span>
              </>
            )}
          </h2>
          {ratio !== null && <TrendChip value={ratio} />}
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground tabular-nums">
          {shortDate(trend.start)}–{shortDate(trend.end)} · {count(previous)}
          {ratio !== null ? " 대비" : " · 비교 불가"}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-1">
          <p className="text-[13px] font-medium tabular-nums">
            {points[0].label}–{points[points.length - 1].label} · 일별 {name}
          </p>
          <Button
            size="sm"
            type="button"
            variant="ghost"
            className="-me-2 px-2 text-xs text-muted-foreground"
            onClick={() => showTable(!table)}
          >
            {table ? <ChartSpline aria-hidden /> : <Table2 aria-hidden />}
            {table ? "그래프로 보기" : "표로 보기"}
          </Button>
        </div>
        <div className="min-w-0" ref={plot}>
          {table ? (
            <table className="w-full table-fixed text-end text-[13px] tabular-nums">
              <caption className="sr-only">날짜별 {name}과 관련 작업</caption>
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 text-start font-medium">날짜</th>
                  <th className="font-medium">{name}</th>
                  <th className="font-medium">작업</th>
                </tr>
              </thead>
              <tbody>
                {points.map((p) => (
                  <tr
                    key={p.date}
                    className="border-t border-border/60 has-[[aria-pressed=true]]:bg-muted/55"
                  >
                    <th scope="row" className="text-start">
                      <Button
                        type="button"
                        aria-label={dayName(p.date) + " 선택"}
                        variant="ghost"
                        size="sm"
                        aria-pressed={day === p.date}
                        className="gap-1 px-2 tabular-nums"
                        onClick={() => selectDay(p.date)}
                      >
                        {p.label}
                        {p.date === day && <Check aria-hidden />}
                      </Button>
                    </th>
                    <td>{count(p[metric])}</td>
                    <td className="pe-1">
                      {state.tasks.filter((t) => t.day === p.date).length}건
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <AreaChart
              key={metric + period}
              selectedPoint={index}
              onPointSelect={(i) => selectDay(points[i].date)}
              title={"일별 " + name + " 추이"}
              data={points}
              series={[{ key: metric, label: name }]}
              plotWidth={width}
              unit="명"
              showLegend={false}
              className="max-w-none gap-0 rounded-none border-0 bg-transparent px-0 py-2 [&_figcaption]:sr-only [&_svg]:max-h-60"
            />
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-border/65 pt-3">
          <div className="flex min-w-0 flex-wrap items-center gap-1 text-sm font-semibold">
            <Select value={day} onValueChange={selectDay}>
              <SelectTrigger
                size="sm"
                ref={dateChoice}
                aria-label="선택 날짜"
                className="gap-1.5 px-2"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {points.map((p) => (
                  <SelectItem value={p.date} key={p.date}>
                    {dayName(p.date)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="ms-1 tabular-nums" role="status">
              {name} {count(chosen[metric])}
            </span>
          </div>
          {highest?.date === day ? (
            <span className="pe-1 text-xs font-medium text-(--ui-secondary-fg,var(--foreground))">
              기간 내 최다
            </span>
          ) : (
            highest &&
            peak && (
              <Button
                variant="ghost"
                size="sm"
                type="button"
                className="-me-2 gap-1 px-2 text-xs font-medium text-muted-foreground"
                onClick={() => {
                  selectDay(highest.date)
                  requestAnimationFrame(() =>
                    dateChoice.current?.focus({ preventScroll: true })
                  )
                }}
              >
                최다 {highest.label} · {count(peak.value)}
                <ChevronRight aria-hidden className="size-3!" />
              </Button>
            )
          )}
        </div>
        {metric === "signups" && total !== null && (
          <details className="group/goal mt-1">
            <summary className="flex min-h-9 w-fit cursor-pointer list-none items-center gap-1 rounded-lg text-[13px] text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              가입 목표 {Math.round((100 * total) / goal)}% 달성{" "}
              <ChevronDown
                aria-hidden
                className="size-3.5 group-open/goal:rotate-180"
              />
            </summary>
            <GoalProgress goal={goal} current={total} />
          </details>
        )}
      </section>
      <aside
        aria-label="주목할 작업"
        className="flex min-w-0 flex-col gap-6 rounded-b-[inherit] border-t border-border/60 bg-muted/25 p-4 @min-[34rem]/studio:p-6 @min-[46rem]/studio:rounded-bl-none @min-[46rem]/studio:border-s @min-[46rem]/studio:border-t-0 @min-[58rem]/studio:p-7"
      >
        <div>
          <h2
            aria-live="polite"
            className="text-base font-semibold tracking-tight"
          >
            {dayName(day)} 작업{" "}
            <span className="ms-0.5 text-(--ui-secondary-fg) tabular-nums">
              {related.length}
            </span>
          </h2>
          {related.length ? (
            <ul className="my-2 divide-y divide-border/60">
              {related.map((task) => (
                <li key={task.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-1 rounded-xl py-3 text-start text-sm hover:text-(--ui-secondary-fg) focus-visible:outline-2 focus-visible:outline-ring"
                    onClick={() =>
                      navigate("kanban", {
                        item: task.id,
                        day,
                        scope: null,
                        filter: null,
                        lane: task.lane,
                      })
                    }
                  >
                    <span className="grid gap-1">
                      <strong className="font-medium">{task.label}</strong>
                      <span className="text-xs text-muted-foreground">
                        {task.owner === "미정" ? "담당 미정" : task.owner} ·{" "}
                        {laneName(task.lane)}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="my-4 text-[13px]/5 break-keep text-muted-foreground">
              이 날짜에 연결된 작업이 없어요.
            </p>
          )}
          <Button
            type="button"
            className="w-full"
            onClick={
              related.length
                ? openDay
                : () =>
                    navigate("kanban", {
                      scope: "all",
                      filter: null,
                      lane: null,
                    })
            }
          >
            {related.length ? "작업 보기" : "전체 보드 보기"}
            <ArrowRight aria-hidden />
          </Button>
        </div>
        <div className="grid gap-2 border-t border-border/70 pt-5">
          <h3 className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
            프로젝트 전체 · 남은 검토{" "}
            <strong className="font-semibold text-foreground">
              {remaining}건
            </strong>
          </h3>
          <button
            type="button"
            className="flex items-center justify-between gap-2 rounded-lg text-start text-sm font-medium hover:text-(--ui-secondary-fg) focus-visible:outline-2 focus-visible:outline-ring"
            onClick={() => navigate("scenario-assistant")}
          >
            {remaining ? "가입 안내 초안 검토" : "반영한 문구 확인"}
            <ChevronRight
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
          </button>
          <p className="mt-2 text-xs/5 break-keep text-muted-foreground">
            작업실 전체의 예시 데이터예요. 작업을 반영해도 기존 {name} 수는
            바뀌지 않아요.
          </p>
        </div>
      </aside>
    </div>
  )
}
