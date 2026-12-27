"use client"

import { useState } from "react"

import { KPI, KPIGroup } from "@/components/ui/display"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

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
export default function Example() {
  const [period, setPeriod] = useState<keyof typeof periods>("month")
  const [active, setActive] = useState(0)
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
    <div className="grid w-full max-w-80 gap-3">
      <ToggleGroup
        type="single"
        size="sm"
        value={period}
        aria-label="지표 기간"
        onValueChange={(next) => {
          if (next === "week" || next === "month") setPeriod(next)
        }}
      >
        <ToggleGroupItem value="month">이번 달</ToggleGroupItem>
        <ToggleGroupItem value="week">이번 주</ToggleGroupItem>
      </ToggleGroup>
      <KPIGroup role="group" aria-label="추이 지표">
        {metrics.map((item, index) => (
          <div
            key={item.label}
            className="relative grid rounded-[var(--ui-radius-surface)] has-aria-pressed:ring-2 has-aria-pressed:ring-[var(--ui-action,var(--primary))]"
          >
            <KPI
              label={item.label}
              value={item.series.reduce((a, b) => a + b, 0)}
              previous={item.previous}
              unit={item.unit}
              comparison={month ? "전월" : "전주"}
            />
            <button
              type="button"
              aria-label={item.label + " 추이"}
              onClick={() => setActive(index)}
              data-slot="kpi-selector"
              aria-pressed={index === active}
              className="absolute inset-0 rounded-[inherit] outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            />
          </div>
        ))}
      </KPIGroup>
      <figure className="px-1 text-xs text-muted-foreground">
        <figcaption aria-live="polite" className="mb-2">
          {title}
        </figcaption>
        <ol className="flex gap-2">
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
              <span className="sr-only">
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
