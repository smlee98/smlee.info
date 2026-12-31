// Adapted from src/components/ui/chart.tsx
"use client"

import { useState } from "react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { TrendChartProps } from "./props"

import "./style.css"

export function chartNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

export function TrendPlot({
  series,
  labels,
  mode,
  marked,
}: Omit<TrendChartProps, "onInspect"> & { marked: number }) {
  const data = labels
  const raw = (i: number, j: number) => chartNumber(series[j].values[i])
  const stacked = mode === "stack"
  const seriesColor = (j: number) =>
    j ? "var(--smlee-status-success)" : "var(--smlee-action-primary)"
  const x = (i: number) => 18 + (i * 364) / Math.max(1, data.length - 1)
  const layer = (index: number, j: number) => {
    const value = raw(index, j)
    const prior =
      !stacked || value === null
        ? 0
        : series.slice(0, j).reduce((n, _, k) => {
            const sample = raw(index, k) ?? 0
            return n + sample
          }, 0)
    return value === null ? null : { base: prior, end: prior + value }
  }
  const max = Math.max(
    1,
    ...series.flatMap((_, j) => data.map((_, i) => layer(i, j)?.end ?? 0))
  )
  const y = (v: number) => 170 - (v * 150) / max
  return (
    <>
      {series.map((item, j) => {
        const kind =
          mode === "mixed" && !j
            ? "bar"
            : mode === "area" || stacked
              ? "area"
              : "line"
        if (kind === "bar") {
          const w = 20
          return (
            <g key={item.label}>
              {data.map((_, i) => {
                const v = layer(i, j)
                if (!v) return null
                const bx = x(i) - w / 2
                const zero = v.end === v.base
                return (
                  <rect
                    key={i}
                    x={bx + Math.min(1, (w - 1) / 2)}
                    y={zero ? y(v.base) - 1 : Math.min(y(v.base), y(v.end))}
                    width={Math.max(1, w - 2)}
                    height={zero ? 2 : Math.abs(y(v.end) - y(v.base))}
                    rx={2.5}
                    fill={seriesColor(j)}
                    opacity={0.4}
                  />
                )
              })}
            </g>
          )
        }
        const runs: number[][] = []
        let run: number[] = []
        data.forEach((_, i) => {
          if (layer(i, j)) run.push(i)
          else if (run.length) {
            runs.push(run)
            run = []
          }
        })
        if (run.length) runs.push(run)
        return (
          <g key={item.label}>
            {runs.map((indices) => {
              const path =
                "M" +
                indices
                  .map((i) => [x(i), y(layer(i, j)!.end)].join(" "))
                  .join(" L")
              return (
                <g key={indices[0]}>
                  {kind === "area" && (
                    <path
                      d={
                        path +
                        " L" +
                        [...indices]
                          .reverse()
                          .map((i) => [x(i), y(layer(i, j)!.base)].join(" "))
                          .join(" L") +
                        " Z"
                      }
                      fill={seriesColor(j)}
                      opacity={0.12}
                    />
                  )}

                  <path
                    d={path}
                    fill="none"
                    stroke={seriesColor(j)}
                    strokeDasharray={j ? "5 3" : undefined}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {indices.map((i) => (
                    <circle
                      key={i}
                      cx={x(i)}
                      cy={y(layer(i, j)!.end)}
                      r={3}

                      fill="none"
                      stroke={seriesColor(j)}
                      strokeWidth={2.5}
                    />
                  ))}
                </g>
              )
            })}
          </g>
        )
      })}
      <line
        x1={x(marked)}
        x2={x(marked)}
        y1={10}
        y2={170}
        stroke="var(--smlee-border-input)"
      />
    </>
  )
}

export function TrendChart({
  series,
  labels,
  mode,
  onInspect,
}: TrendChartProps) {
  const [index, set] = useState(0)
  function inspect(i: number) {
    set(i)
    onInspect(i)
  }
  return (
    <div className="smlee-line-chart">
      <div className="smlee-row">
        {series.map((s, j) => (
          <span key={s.label}>
            {j ? "– –" : "━"} {s.label}
          </span>
        ))}
      </div>
      <div className="smlee-line-chart-plot">
        <svg viewBox="0 0 400 190" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              stroke="var(--smlee-border-divide)"
              d={"M0 " + (20 + i * 50) + "H400"}
            />
          ))}
          <TrendPlot
            series={series}
            labels={labels}
            mode={mode}
            marked={index}
          />
        </svg>
        <div>
          {labels.map((l, i) => (
            <ControlButton
              variant="plain"
              key={l}
              aria-pressed={index === i}
              onClick={() => inspect(i)}
              onFocus={() => inspect(i)}
              onPointerEnter={() => inspect(i)}
            >
              {l}
            </ControlButton>
          ))}
        </div>
      </div>
      <output>
        {labels[index]} ·{" "}
        {series
          .map((s) => s.label + " " + (s.values[index] ?? "값 없음"))
          .join(" / ")}
      </output>
    </div>
  )
}
