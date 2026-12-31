// Adapted from src/components/ui/chart.tsx
"use client"

import { useState } from "react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { ShareChartProps } from "./props"

import "./style.css"

const point = (cx: number, cy: number, r: number, t: number) => [
  cx + Math.sin(t) * r,
  cy - Math.cos(t) * r,
]
const tau = Math.PI * 2
function arc(cx: number, cy: number, r: number, start: number, end: number) {
  const a = point(cx, cy, r, start),
    z = point(cx, cy, r, end)
  return `M${a.join(" ")} A${r} ${r} 0 ${end - start > Math.PI ? 1 : 0} 1 ${z.join(" ")}`
}
export function RingPlot({
  items: data,
  mode,
  selected: highlight,
  portion,
  colors,
  select,
}: Pick<ShareChartProps, "items" | "mode"> & {
  selected: number
  portion: (i: number) => number
  colors: string[]
  select: (i: number) => void
}) {
  const colorAt = (i: number) => colors[i % colors.length]
  const positive = (i: number) => Math.min(100, Math.max(0, portion(i)))
  const maximum = 100
  if (mode === "targets")
    return (
      <>
        {data.map((_, i) => {
          const r = Math.max(6, 96 - i * 18)
          return (
            <g key={i} onClick={() => select(i)}>
              <circle
                cx={110}
                cy={110}
                r={r}
                stroke="var(--smlee-border-divide)"
                fill="none"
                strokeWidth={14}
              />
              {!!positive(i) && (
                <circle
                  cx={110}
                  cy={110}
                  r={r}
                  transform="rotate(-90 110 110)"
                  pathLength={maximum}
                  strokeDasharray={
                    positive(i) === maximum
                      ? undefined
                      : positive(i) + " " + maximum
                  }
                  stroke={colorAt(i)}
                  opacity={highlight < 0 || highlight === i ? 1 : 0.35}
                  strokeWidth={14}
                  fill="none"
                />
              )}
            </g>
          )
        })}
      </>
    )
  const outer = 103,
    inner = 77
  const angles = data.map((_, i) =>
    data.slice(0, i).reduce((sum, _, j) => sum + (positive(j) / 100) * tau, 0)
  )
  return (
    <>
      {data.map((_, i) => {
        const fraction = positive(i) / 100
        const start = angles[i]
        const angle = start + fraction * tau
        if (!fraction) return null
        const end = Math.min(start + tau - 0.000001, angle)
        return (
          <path
            key={i}
            d={arc(110, 110, (outer + inner) / 2, start, end)}
            stroke={colorAt(i)}
            opacity={highlight < 0 || highlight === i ? 1 : 0.35}
            strokeWidth={outer - inner + (highlight === i ? 5 : 0)}
            fill="none"
            onClick={() => select(i)}
          />
        )
      })}
    </>
  )
}

export function ShareChart({
  items,
  mode,
  onSelect,
  selectedIndex,
  summary,
  legend,
}: ShareChartProps) {
  const [internal, set] = useState(-1),
    selection = selectedIndex ?? internal,
    selected = items[selection] ? selection : -1,
    total = items.reduce((n, x) => n + x.value, 0)
  const colors = [
    "var(--smlee-action-primary)",
    "var(--smlee-status-success)",
    "var(--smlee-status-warning)",
    "var(--smlee-border-input)",
  ]
  const portion = (i: number) => {
    const n = mode === "targets" ? items[i].target : total
    return n ? (100 * items[i].value) / n : 0
  }
  function select(i: number) {
    if (selectedIndex === undefined) set(i === selected ? -1 : i)
    onSelect(i)
  }
  return (
    <div className="smlee-pie-chart">
      <div className="smlee-pie-chart-ring">
        <svg viewBox="0 0 220 220" aria-hidden="true">
          <RingPlot
            items={items}
            mode={mode}
            colors={colors}
            portion={portion}
            selected={selected}
            select={select}
          />
        </svg>
        <div className="smlee-pie-chart-summary" role="status">
          {summary ? (
            summary(selected, selected < 0 ? 100 : portion(selected))
          ) : (
            <strong>
              {selected < 0
                ? mode === "share"
                  ? total + "건"
                  : "목표 대비"
                : items[selected].value +
                  "건 · " +
                  Math.round(portion(selected)) +
                  "%"}
            </strong>
          )}
        </div>
      </div>
      <div>
        {items.map((x, i) => (
          <ControlButton
            variant="plain"
            type="button"
            key={x.label}
            aria-pressed={i === selected}
            onClick={() => select(i)}
          >
            <i style={{ background: colors[i % 4] }} />
            {legend ? (
              legend(i, portion(i))
            ) : (
              <>
                {x.label}
                <b>{Math.round(portion(i))}%</b>
              </>
            )}
          </ControlButton>
        ))}
      </div>
    </div>
  )
}
