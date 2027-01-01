"use client"

import { ArrowDown, ArrowUp } from "lucide-react"

import { Badge } from "./badge"
import styles from "./kpi.module.css"
import { displayedDifference, NumberValue } from "./number-value"

type KPIProps = {
  label: string
  value: number
  previous: number
  unit: string
  period: string
  better: "up" | "down"
  digits?: number
}

export function KPI({
  label,
  value,
  previous,
  unit,
  period,
  better,
  digits = 0,
}: KPIProps) {
  const difference = displayedDifference(value, previous, digits)
  const direction = difference > 0 ? "up" : "down"
  const improved = direction === better
  const Icon = direction === "up" ? ArrowUp : ArrowDown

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
        {difference === 0 ? (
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
              {direction === "up" ? "증가" : "감소"} ·{" "}
              {improved ? "개선" : "악화"}
            </span>
          </Badge>
        )}
      </span>
    </div>
  )
}
