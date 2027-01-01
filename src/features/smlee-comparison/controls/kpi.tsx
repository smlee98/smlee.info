"use client"

import { useId } from "react"
import { ArrowDown, ArrowUp } from "lucide-react"

import { Badge } from "./badge"
import { useInspection } from "./chart"
import styles from "./kpi.module.css"
import { displayedDifference, formatNumber, NumberValue } from "./number-value"

type TrendPoint = { label: string; value: number }

type KPIProps = {
  trend?: readonly TrendPoint[]
  label: string
  value: number
  previous: number
  unit: string
  period: string
  better: "up" | "down"
  digits?: number
}

function Difference({
  value,
  previous,
  digits = 0,
  better,
  unit,
}: Pick<KPIProps, "value" | "previous" | "digits" | "better" | "unit">) {
  const difference = displayedDifference(value, previous, digits)
  const direction = difference > 0 ? "up" : "down"
  const improved = direction === better
  const Icon = direction === "up" ? ArrowUp : ArrowDown

  return difference === 0 ? (
    <Badge tone="neutral">변화 없음</Badge>
  ) : (
    <Badge tone={improved ? "success" : "danger"}>
      <Icon aria-hidden />
      <NumberValue
        value={Math.abs(difference)}
        unit={unit}
        size="inline"
        digits={digits}
      />
      <span className={styles.sr}>
        {direction === "up" ? "증가" : "감소"} · {improved ? "개선" : "악화"}
      </span>
    </Badge>
  )
}

function TrendMetric({
  label,
  value,
  trend,
  digits,
  unit,
  period,
  previous,
  better,
}: KPIProps & { trend: readonly TrendPoint[] }) {
  const gradient = useId()
  const { selected, point, dismiss } = useInspection(trend.length)
  const current = trend[selected ?? trend.length - 1]
  const amount = selected === null ? value : current.value
  const values = trend.map((item) => item.value)
  const low = Math.min(...values)
  const range = Math.max(...values) - low
  const points = values.map((v, i) => ({
    x: ((i + 0.5) * 300) / values.length,
    y: range === 0 ? 34 : 57 - ((v - low) / range) * 46,
  }))
  const path = points
    .map(({ x, y }, i) => (i === 0 ? "M" : "L") + x + " " + y)
    .join(" ")
  const active = points[selected ?? points.length - 1]

  return (
    <div
      className={styles.trend}
      data-slot="kpi"
      role="group"
      aria-label={label}
    >
      <div className={styles.heading}>
        <span className={styles.label}>{label}</span>
        <Difference
          value={amount}
          previous={previous}
          digits={digits}
          unit={unit}
          better={better}
        />
      </div>
      <NumberValue value={amount} unit={unit} digits={digits} size="medium" />
      <div className={styles.plot} data-slot="sparkline" {...dismiss}>
        <svg viewBox="0 0 300 68" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".21" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            fill={"url(#" + gradient + ")"}
            d={path + " V68 H" + points[0].x + " Z"}
          />
          <path
            fill="none"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
            strokeWidth="2"
            d={path}
          />
        </svg>
        <span
          className={styles.point}
          aria-hidden="true"
          data-active={selected != null}
          style={{ left: active.x / 3 + "%", top: (active.y / 68) * 100 + "%" }}
        />
        {trend.map(({ label, value }, i) => (
          <button
            key={i}
            type="button"
            {...point(i)}
            aria-label={label + ", " + formatNumber(value, digits ?? 0) + unit}
          />
        ))}
      </div>
      <div className={styles.legend}>
        <span>{current.label}</span>
        <span>{period} 대비</span>
      </div>
    </div>
  )
}

export function KPI(props: KPIProps) {
  const { label, value, unit, period, digits = 0, trend } = props
  if (
    trend &&
    trend.length > 1 &&
    trend.every((item) => Number.isFinite(item.value))
  ) {
    return <TrendMetric {...props} trend={trend} />
  }
  return (
    <div
      className={styles.metric}
      data-slot="kpi"
      role="group"
      aria-label={label}
    >
      <span className={styles.label}>{label}</span>
      <NumberValue
        value={value}
        unit={unit}
        size="medium"
        digits={digits}
        motion="roll"
      />
      <span className={styles.compare}>
        <span>{period} 대비</span>
        <Difference {...props} />
      </span>
    </div>
  )
}
