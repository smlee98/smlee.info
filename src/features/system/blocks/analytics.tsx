"use client"

import { useEffect, useId, useRef, useState } from "react"
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  MousePointer2,
  UserPlus,
  UsersRound,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { AreaChart, chartNumber } from "@/components/ui/chart"
import { NumberValue, TrendChip } from "@/components/ui/number-value"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const metrics = {
  visits: { label: "방문", icon: UsersRound },
  trials: { label: "체험 시작", icon: MousePointer2 },
  signups: { label: "가입", icon: UserPlus },
}
export type Metric = keyof typeof metrics
type Point = { label: string; date?: string; from?: string } & Record<
  Metric,
  number | null
>
export type AnalyticsPeriod = {
  id: string
  label: string
  dates: string
  points: readonly Point[]
  previous: Readonly<Record<Metric, number>>
}

const days = [
  { label: "12.17", date: "2026-12-17", visits: 714, trials: 82, signups: 32 },
  {
    label: "12.18",
    date: "2026-12-18",
    visits: 1148,
    trials: 118,
    signups: 41,
  },
  { label: "12.19", date: "2026-12-19", visits: 867, trials: 120, signups: 37 },
  { label: "12.20", date: "2026-12-20", visits: 1256, trials: 96, signups: 52 },
  {
    label: "12.21",
    date: "2026-12-21",
    visits: 1130,
    trials: 116,
    signups: 53,
  },
  {
    label: "12.22",
    date: "2026-12-22",
    visits: 1542,
    trials: 126,
    signups: 68,
  },
  {
    label: "12.23",
    date: "2026-12-23",
    visits: 1476,
    trials: 135,
    signups: 61,
  },
]

export function analyticsSummary(points: readonly Point[], metric: Metric) {
  let total: number | null = null
  let peak: { label: string; value: number } | undefined
  let missing = 0
  for (const point of points) {
    const value = chartNumber(point[metric])
    if (value === null) {
      missing++
      continue
    }
    total = (total ?? 0) + value
    if (!peak || value > peak.value) peak = { label: point.label, value }
  }
  return { total, peak, missing }
}

// Keep the original day when zooming out to a week and back in.
export function closestPeriodPoint(
  points: readonly Point[],
  choice: Point,
  metric: Metric
) {
  let closest: number | undefined
  let distance = Infinity
  const target = Date.parse(choice.date ?? "")
  points.forEach((point, i) => {
    if (chartNumber(point[metric]) === null) return
    const end = Date.parse(point.date ?? "")
    const start = point.from ? Date.parse(point.from) : end
    const gap =
      point.label === choice.label
        ? 0
        : Math.max(0, start - target, target - end)
    if (gap < distance) {
      closest = i
      distance = gap
    }
  })
  return closest
}

export const analyticsPeriods: readonly AnalyticsPeriod[] = [
  {
    id: "week",
    label: "최근 7일",
    dates: "12.17–12.23",
    previous: { visits: 6740, trials: 729, signups: 307 },
    points: days,
  },
  {
    id: "month",
    label: "최근 28일",
    dates: "11.26–12.23",
    previous: { visits: 23671, trials: 2180, signups: 1087 },
    points: [
      {
        label: "11.26–12.02",
        from: "2026-11-26",
        date: "2026-12-02",
        visits: 5029,
        trials: 482,
        signups: 223,
      },
      {
        label: "12.03–12.09",
        from: "2026-12-03",
        date: "2026-12-09",
        visits: 6508,
        trials: 531,
        signups: 284,
      },
      {
        label: "12.10–12.16",
        from: "2026-12-10",
        date: "2026-12-16",
        visits: 6740,
        trials: 729,
        signups: 307,
      },
      {
        label: "12.17–12.23",
        from: days[0].date,
        date: days[days.length - 1].date,
        visits: analyticsSummary(days, "visits").total,
        trials: analyticsSummary(days, "trials").total,
        signups: analyticsSummary(days, "signups").total,
      },
    ],
  },
]

const number = new Intl.NumberFormat("ko-KR")
const metricIds: Metric[] = ["visits", "trials", "signups"]

export default function Example({
  periods = analyticsPeriods,
  cohort = periods === analyticsPeriods ? "작업실 전체" : undefined,
}: { periods?: readonly AnalyticsPeriod[]; cohort?: string } = {}) {
  const heading = useId()
  const [period, setPeriod] = useState("")
  const [metric, setMetric] = useState<Metric>("visits")
  const [choice, setChoice] = useState<Point>()
  const [plotWidth, setPlotWidth] = useState(292)
  const [compact, setCompact] = useState(false)
  const plot = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!plot.current) return
    const observer = new ResizeObserver(([entry]) => {
      // Container width is set by the panel grid, independently of the chart.
      // Widen the internal viewBox, not the text, keeping the rendered height near 218px.
      setCompact(entry.contentRect.width < 340)
      setPlotWidth(Math.max(216, Math.round(entry.contentRect.width / 1.36)))
    })
    observer.observe(plot.current)
    return () => observer.disconnect()
  }, [])
  const active = periods.find(({ id }) => id === period) ?? periods[0]
  const data = active?.points ?? []
  const summaries = {
    visits: analyticsSummary(data, "visits"),
    trials: analyticsSummary(data, "trials"),
    signups: analyticsSummary(data, "signups"),
  }
  const { total, peak, missing } = summaries[metric]
  const index = choice && closestPeriodPoint(data, choice, metric)
  const selected = index === undefined ? undefined : data[index]
  const prior = active?.previous[metric] ?? 0
  const change =
    prior > 0 && total !== null && !missing ? (total - prior) / prior : null
  const title = metrics[metric].label

  return (
    <section
      aria-labelledby={heading}
      data-block-preview="analytics"
      className="studio-block max-w-[58rem]"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-border/65 px-4 py-3.5 @min-[34rem]:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden className="studio-block-icon grid">
            <Activity className="size-4" />
          </span>
          <div>
            {cohort && (
              <p className="text-xs leading-4 font-medium text-muted-foreground">
                {cohort}
              </p>
            )}
            <h3
              id={heading}
              className="text-base leading-snug font-semibold tracking-tight"
            >
              활동 분석
            </h3>
          </div>
        </div>
        <Select
          value={active?.id ?? ""}
          onValueChange={setPeriod}
          disabled={!periods.length}
        >
          <SelectTrigger
            aria-label="분석 기간"
            size="sm"
            className="gap-2 bg-card"
          >
            <CalendarDays
              className="size-3.5! text-muted-foreground"
              aria-hidden
            />
            <SelectValue placeholder="분석 기간" />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {periods.map(({ id, label }) => (
              <SelectItem key={id} value={id}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </header>
      <div className="grid min-w-0 @min-[37rem]:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="min-w-0 px-4 pt-3.5 pb-1 @min-[34rem]:px-6">
          <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
            <div aria-live="polite" className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                전체 {title}
              </p>
              {total === null ? (
                <p className="font-medium">집계 없음</p>
              ) : (
                <p className="flex flex-wrap items-baseline gap-1.5 wrap-anywhere">
                  <NumberValue
                    value={total}
                    className="text-3xl leading-none font-semibold tracking-[-.05em] @min-[36rem]:text-4xl"
                  />
                  <span className="text-xs text-muted-foreground">명</span>
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {change !== null ? (
                <>
                  <TrendChip value={change} /> 이전 기간 대비
                </>
              ) : total === null ? (
                "비교할 자료가 없어요"
              ) : missing ? (
                "미집계 구간 제외"
              ) : (
                "이전 기간과 비교할 수 없어요"
              )}
            </div>
          </div>
          <div ref={plot} className="min-w-0">
            <AreaChart
              key={(active?.id ?? "empty") + ":" + metric}
              title={title + " 추이"}
              data={data}
              formatAxisLabel={
                compact ? (label) => label.split("–")[0] : undefined
              }
              selectedPoint={index}
              onPointSelect={(i) => {
                if (chartNumber(data[i][metric]) !== null) setChoice(data[i])
              }}
              series={[{ key: metric, label: title }]}
              unit="명"
              plotWidth={plotWidth}
              showLegend={false}
              className="max-w-none gap-0 rounded-none border-0 bg-transparent px-0 pt-3 pb-0 [&_figcaption]:sr-only [&_svg]:max-h-[15rem]"
            />
            {compact && data.some((point) => point.label.includes("–")) && (
              <p className="text-center text-xs text-muted-foreground">
                주별 시작일 기준
              </p>
            )}
          </div>
        </div>
        <aside className="grid content-start gap-1.5 rounded-ee-[21px] rounded-es-[21px] border-t border-border/65 bg-muted/30 px-3 py-3.5 @min-[37rem]:rounded-es-none @min-[37rem]:border-s @min-[37rem]:border-t-0 @min-[37rem]:px-4 @min-[37rem]:py-4">
          <div className="mb-0.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-1.5">
            <p className="text-[13px] font-semibold">지표 선택</p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {active?.dates}
            </p>
          </div>
          <div role="group" aria-label="분석 지표" className="grid gap-1.5">
            {metricIds.map((key) => {
              const { icon: Icon, label } = metrics[key]
              return (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-pressed={metric === key}
                  onClick={() => setMetric(key)}
                  className="min-w-0 justify-start gap-2 px-2.5 aria-pressed:bg-card aria-pressed:ring-1 aria-pressed:ring-(--ui-action,var(--primary))/45"
                >
                  <Icon
                    className="size-3.5! text-(--ui-secondary-fg,var(--foreground))"
                    aria-hidden
                  />
                  <span className="min-w-0 truncate">{label}</span>
                  <span className="ms-auto text-xs tabular-nums">
                    {summaries[key].total === null
                      ? "집계 없음"
                      : number.format(summaries[key].total)}
                  </span>
                  {metric === key && (
                    <ArrowUpRight
                      className="size-3! text-muted-foreground"
                      aria-hidden
                    />
                  )}
                </Button>
              )
            })}
          </div>
          {selected && (
            <p
              role="status"
              className="flex flex-wrap justify-between gap-1 px-1.5 pt-2 text-xs tabular-nums"
            >
              <span>선택 · {selected.label}</span>
              <strong>{number.format(selected[metric]!)}명</strong>
            </p>
          )}
          {peak && (
            <dl className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 border-t border-border/65 px-1.5 pt-3">
              <dt className="min-w-0 text-xs text-muted-foreground">
                <span className="block font-medium text-foreground">
                  최고 기록
                </span>
                <span className="tabular-nums">{peak.label}</span>
              </dt>
              <dd className="text-sm font-semibold tabular-nums">
                {number.format(peak.value)}명
              </dd>
            </dl>
          )}
        </aside>
      </div>
    </section>
  )
}
