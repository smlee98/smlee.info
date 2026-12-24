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
import { AreaChart } from "@/components/ui/chart"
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
type Metric = keyof typeof metrics
type Point = { label: string } & Record<Metric, number>
export type AnalyticsPeriod = {
  id: string
  label: string
  dates: string
  points: readonly Point[]
  previous: Readonly<Record<Metric, number>>
}

const demoPeriods: readonly AnalyticsPeriod[] = [
  {
    id: "week",
    label: "최근 7일",
    dates: "12.17–12.23",
    previous: { visits: 6740, trials: 729, signups: 307 },
    points: [
      { label: "12.17", visits: 714, trials: 82, signups: 32 },
      { label: "12.18", visits: 1148, trials: 118, signups: 41 },
      { label: "12.19", visits: 867, trials: 120, signups: 37 },
      { label: "12.20", visits: 1256, trials: 96, signups: 52 },
      { label: "12.21", visits: 1130, trials: 116, signups: 53 },
      { label: "12.22", visits: 1542, trials: 126, signups: 68 },
      { label: "12.23", visits: 1476, trials: 135, signups: 61 },
    ],
  },
  {
    id: "month",
    label: "최근 28일",
    dates: "11.26–12.23",
    previous: { visits: 23671, trials: 2180, signups: 1087 },
    points: [
      { label: "11.26–12.02", visits: 5029, trials: 482, signups: 223 },
      { label: "12.03–12.09", visits: 6508, trials: 531, signups: 284 },
      { label: "12.10–12.16", visits: 6740, trials: 729, signups: 307 },
      { label: "12.17–12.23", visits: 8133, trials: 793, signups: 344 },
    ],
  },
]

const number = new Intl.NumberFormat("ko-KR")
const metricIds: Metric[] = ["visits", "trials", "signups"]
const accent = "var(--ui-solid,var(--ui-action,var(--primary)))"

export default function Example({
  periods = demoPeriods,
}: { periods?: readonly AnalyticsPeriod[] } = {}) {
  const heading = useId()
  const [period, setPeriod] = useState("")
  const [metric, setMetric] = useState<Metric>("visits")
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
  const totals = { visits: 0, trials: 0, signups: 0 }
  for (const point of active?.points ?? []) {
    for (const key of metricIds) totals[key] += point[key]
  }
  const data = active?.points ?? []
  const peak = data.reduce<Point | undefined>(
    (best, point) => (!best || point[metric] > best[metric] ? point : best),
    undefined
  )
  const prior = active?.previous[metric] ?? 0
  const change = (totals[metric] - prior) / prior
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
            <p className="text-xs leading-4 font-medium text-muted-foreground">
              워크스페이스 · 인사이트
            </p>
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
              <p className="flex flex-wrap items-baseline gap-1.5 wrap-anywhere">
                <NumberValue
                  value={totals[metric]}
                  className="text-3xl leading-none font-semibold tracking-[-.05em] @min-[36rem]:text-4xl"
                />
                <span className="text-xs text-muted-foreground">명</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {prior > 0 && data.length > 0 ? (
                <>
                  <TrendChip value={change} /> 이전 기간 대비
                </>
              ) : (
                (active?.dates ?? "비교할 기간이 없어요")
              )}
            </div>
          </div>
          <div ref={plot} className="min-w-0">
            <AreaChart
              key={(active?.id ?? "empty") + ":" + metric}
              title={title + " 추이"}
              data={
                compact
                  ? data.map((point) => ({
                      ...point,
                      label: point.label.split("–")[0],
                    }))
                  : data
              }
              series={[{ key: metric, label: title, color: accent }]}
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
                    {number.format(totals[key])}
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
          {peak && (
            <dl className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 border-t border-border/65 px-1.5 pt-3">
              <dt className="min-w-0 text-xs text-muted-foreground">
                <span className="block font-medium text-foreground">
                  최고 기록
                </span>
                <span className="tabular-nums">{peak.label}</span>
              </dt>
              <dd className="text-sm font-semibold tabular-nums">
                {number.format(peak[metric])}명
              </dd>
            </dl>
          )}
        </aside>
      </div>
    </section>
  )
}
