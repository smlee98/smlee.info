"use client"

import { useState } from "react"

import { TrendChip } from "@/components/ui/number-value"
import {
  Segment as ToggleGroup,
  SegmentItem as ToggleGroupItem,
} from "@/components/sml/segment"

const periods = {
  month: [
    {
      label: "방문",
      unit: "회",
      series: [1890, 2260, 1910, 2180],
      previous: 7331,
    },
    { label: "저장", unit: "건", series: [57, 63, 48, 65], previous: 239 },
  ],
  week: [
    {
      label: "방문",
      unit: "회",
      series: [305, 262, 388, 302, 271, 352, 300],
      previous: 2080,
    },
    {
      label: "저장",
      unit: "건",
      series: [10, 7, 8, 12, 13, 9, 6],
      previous: 63,
    },
  ],
}
export function Metrics({
  initial = "visit",
  baseline = "지난달",
}: {
  initial?: "visit" | "group" | "trend"
  baseline?: "지난달" | "0회"
} = {}) {
  const [detail, setDetail] = useState(initial === "trend")
  const [period, setPeriod] = useState<keyof typeof periods>("month")
  const [active, setActive] = useState(initial === "trend" ? 1 : 0)
  const month = period === "month",
    metrics = periods[period],
    metric = metrics[active]
  const title =
    metric.label +
    " · " +
    (month ? "주별" : "일별") +
    " 추이 (" +
    metric.unit +
    ")"
  return (
    <div className="@container/kpi grid w-full max-w-80 min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
      <ToggleGroup
        className="w-full"
        type="single"

        value={period}
        aria-label="지표 기간"
        onValueChange={(next) => {
          if (next === "week" || next === "month") setPeriod(next)
        }}
      >
        <ToggleGroupItem value="month">이번 달</ToggleGroupItem>
        <ToggleGroupItem value="week">이번 주</ToggleGroupItem>
      </ToggleGroup>
      <div
        role="group"
        aria-label="추이 지표"
        className="grid grid-cols-2 gap-2"
      >
        {metrics.map((item, index) => {
          const sum = item.series.reduce((a, b) => a + b, 0)
          const previous = baseline === "0회" ? 0 : item.previous
          return (
            <button
              key={item.label}
              type="button"
              className="grid min-w-0 justify-items-start gap-1 rounded-2xl p-2 text-left focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-muted @[260px]/kpi:p-3"
              aria-label={item.label + " 추이"}
              aria-pressed={active === index}
              onClick={() => {
                setDetail(active !== index || !detail)
                setActive(index)
              }}
            >
              <span className="text-sm text-muted-foreground">
                {item.label}
              </span>
              <strong className="text-xl tabular-nums @[260px]/kpi:text-2xl">
                {sum.toLocaleString("ko-KR")}
                <span className="text-sm">{item.unit}</span>
              </strong>
              {previous > 0 && (
                <TrendChip value={(sum - previous) / previous} />
              )}
            </button>
          )
        })}
      </div>
      {detail && (
        <p role="status" className="text-sm tabular-nums">
          {month ? "지난달" : "지난주"}{" "}
          {baseline === "0회"
            ? "비교 기준이 없어요."
            : metric.previous.toLocaleString("ko-KR") +
              metric.unit +
              " · " +
              (
                metric.series.reduce((a, b) => a + b, 0) - metric.previous
              ).toLocaleString("ko-KR", { signDisplay: "always" }) +
              metric.unit}
        </p>
      )}
      <figure className="px-1 text-xs text-muted-foreground">
        <figcaption aria-live="polite" className="mb-2">
          {title}
        </figcaption>
        <ol className="flex gap-1 @[270px]/kpi:gap-2">
          {metric.series.map((v, index) => (
            <li
              key={index}
              className="flex min-w-0 flex-1 flex-col items-center gap-1 tabular-nums"
            >
              <span className="flex h-9 w-full items-end">
                <span
                  aria-hidden
                  className="w-full rounded-t-[4px] bg-[var(--ui-action,var(--primary))]/60"
                  style={{
                    height: (v / Math.max(...metric.series)) * 100 + "%",
                  }}
                />
              </span>
              <span>{month ? index + 1 + "주" : "월화수목금토일"[index]}</span>
              <span className="font-medium text-foreground max-[359px]:text-[11px]">
                {v}
                {metric.unit}
              </span>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  )
}
