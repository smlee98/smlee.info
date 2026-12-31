// Adapted from src/components/ui/chart.tsx
"use client"

import { useState } from "react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { BarChartProps } from "./props"

import "./style.css"

export function chartNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

export function BarMark({
  value,
  orientation,
  max,
}: Pick<BarChartProps, "orientation"> & { value: number | null; max: number }) {
  const vertical = orientation === "vertical"
  const v = chartNumber(value)
  const layer = (sample: number) => ({ base: 0, end: sample })
  const y = (sample: number) => 50 - (sample * 50) / max
  const bar = v === null ? null : layer(v)
  if (!bar || bar.end === bar.base) return null

  const start = Math.min(y(bar.base), y(bar.end))
  const size = Math.abs(y(bar.end) - y(bar.base))
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
    >
      <rect
        x={vertical ? 0 : 100 - start - size}
        y={vertical ? start : 0}
        width={vertical ? 100 : size}
        height={vertical ? size : 100}
        fill={
          bar.end < 0
            ? "var(--smlee-status-error)"
            : "var(--smlee-action-primary)"
        }
      />
    </svg>
  )
}

export function BarChart({ items, orientation, onPick }: BarChartProps) {
  const [index, set] = useState(0),
    max = Math.max(1, ...items.map((x) => Math.abs(x.value ?? 0)))
  return (
    <div className="smlee-bar-chart" data-direction={orientation}>
      {items.map(({ label, value }, i) => (
        <ControlButton
          variant="plain"
          key={label}
          aria-pressed={index === i}
          onClick={() => {
            set(i)
            onPick(i)
          }}
        >
          <span>{label}</span>
          <span className="smlee-bar-chart-bar">
            <BarMark value={value} orientation={orientation} max={max} />
          </span>
          <b>{value === null ? "값 없음" : (value > 0 ? "+" : "") + value}</b>
        </ControlButton>
      ))}
    </div>
  )
}
