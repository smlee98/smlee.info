// Adapted from src/components/ui/chart.tsx
"use client"

import { useState } from "react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { RadarChartProps } from "./props"

import "./style.css"

const point = (cx: number, cy: number, r: number, t: number) => [
  cx + Math.sin(t) * r,
  cy - Math.cos(t) * r,
]
const tau = Math.PI * 2
export function RadarPlot({
  axes: data,
  series,
  max: radarScale,
  axis,
}: Pick<RadarChartProps, "axes" | "series" | "max"> & { axis: number }) {
  const raw = (i: number, j: number) => series[j].scores[i]
  const seriesColor = (j: number) =>
    j ? "var(--smlee-status-success)" : "var(--smlee-action-primary)"
  const dashed = (s: RadarChartProps["series"][number]) => series.indexOf(s) > 0
  const pts = (r: number) =>
    data
      .map((_, i) => point(120, 120, r, (i * tau) / data.length).join(" "))
      .join(" ")
  return (
    <>
      {[18.4, 36.8, 55.2, 73.6, 92].map((r) => (
        <polygon
          key={r}
          points={pts(r)}
          fill="none"
          stroke="var(--smlee-border-divide)"
        />
      ))}
      {series.map((s, j) => (
        <polygon
          key={s.name}
          points={data
            .map((_, i) =>
              point(
                120,
                120,
                92 * Math.min(1, Math.max(0, raw(i, j) / radarScale)),
                (i * tau) / data.length
              ).join(" ")
            )
            .join(" ")}
          fill="none"

          stroke={seriesColor(j)}
          strokeDasharray={dashed(s) ? "5 3" : undefined}
          strokeWidth={2}
        />
      ))}
      {data.map((row, i) => {
        const xy = point(120, 120, 92, (i * tau) / data.length)

        return (
          <line
            key={row}
            x1={120}
            y1={120}
            x2={xy[0]}
            y2={xy[1]}
            stroke={
              axis === i
                ? "var(--smlee-action-primary)"
                : "var(--smlee-border-divide)"
            }
          />
        )
      })}
    </>
  )
}

export function RadarChart({ axes, series, max, onInspect }: RadarChartProps) {
  const [axis, set] = useState(0)
  return (
    <div className="smlee-radar-chart">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <RadarPlot axes={axes} series={series} max={max} axis={axis} />
      </svg>
      <div>
        {axes.map((a, i) => (
          <ControlButton
            variant="plain"
            key={a}
            aria-pressed={i === axis}
            onClick={() => {
              set(i)
              onInspect(i)
            }}
          >
            {a}
            <b>
              {series.map((s) => s.name + " " + s.scores[i] + "점").join(" / ")}
            </b>
          </ControlButton>
        ))}
      </div>
    </div>
  )
}
