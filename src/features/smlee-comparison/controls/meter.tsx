import type { ComponentProps } from "react"

import styles from "./meter.module.css"
import { cn } from "./utils"

type MeterProps = Omit<ComponentProps<"div">, "role"> & {
  value: number
  max?: number
  warning?: number
  unit?: string
}

const format = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 10 })

function Meter({
  className,
  value,
  max = 100,
  warning = 0.8,
  unit = "",
  ...props
}: MeterProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const amount = Number.isFinite(value) ? Math.max(0, value) : 0
  const current = Math.min(amount, limit)
  const ratio = current / limit
  const threshold = Number.isFinite(warning)
    ? Math.max(0, Math.min(1, warning))
    : 0.8
  const state =
    amount > limit
      ? "over"
      : amount === limit
        ? "full"
        : ratio >= threshold
          ? "warning"
          : "normal"
  const difference = Math.abs(limit - amount)
  const description = `${format.format(limit)}${unit} 중 ${format.format(amount)}${unit} 사용, ${format.format(difference)}${unit} ${state === "over" ? "초과" : state === "full" ? "남음, 한도 도달" : state === "warning" ? "남음, 한도 임박" : "남음"}`
  return (
    <div
      data-slot="meter"
      data-state={state}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={current}
      aria-valuetext={description}
      className={cn(styles.track, className)}
      {...props}
    >
      <span className={styles.fill} style={{ width: ratio * 100 + "%" }} />
      <span
        className={styles.threshold}
        style={{ left: threshold * 100 + "%" }}
      />
    </div>
  )
}

export { Meter }
