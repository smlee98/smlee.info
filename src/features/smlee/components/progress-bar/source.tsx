// Adapted from src/components/ui/progress.tsx
"use client"

import { useId } from "react"

import type { ProgressProps } from "./props"

import "./style.css"

type ProgressControlProps = Omit<React.ComponentProps<"div">, "role"> & {
  value?: number | null
  max?: number
  indicatorClassName?: string
}

function progressState(value: ProgressControlProps["value"], maximum = 100) {
  const max = Number.isFinite(maximum) && maximum > 0 ? maximum : 100
  const now =
    value != null && Number.isFinite(value)
      ? Math.max(0, Math.min(value, max))
      : undefined
  return {
    "aria-valuemin": 0,
    "aria-valuemax": max,
    "aria-valuenow": now,
    "data-state":
      now === undefined
        ? "indeterminate"
        : now === max
          ? "complete"
          : "loading",
  }
}

function Line({
  value,
  max,
  className,
  indicatorClassName,
  ...props
}: ProgressControlProps) {
  const state = progressState(value, max)
  const percent = ((state["aria-valuenow"] ?? 0) / state["aria-valuemax"]) * 100
  return (
    <div
      data-slot="progress"
      role="progressbar"
      {...state}
      className={className}
      {...props}
    >
      <div
        data-slot="progress-indicator"
        className={indicatorClassName}
        style={{
          width: state["aria-valuenow"] === undefined ? "40%" : "100%",
          transform:
            state["aria-valuenow"] === undefined
              ? undefined
              : "scaleX(" + percent / 100 + ")",
        }}
      />
    </div>
  )
}

function ProgressCircle({
  value,
  max,
  size = 40,
  strokeWidth = 3,
  className,
  indicatorClassName,
  children,
  ...props
}: ProgressControlProps & { size?: number; strokeWidth?: number }) {
  const state = progressState(value, max)
  const paint = useId()
  const radius = Math.max(0, (size - strokeWidth) / 2)
  const percent =
    state["aria-valuenow"] === undefined
      ? 28
      : (state["aria-valuenow"] / state["aria-valuemax"]) * 100
  return (
    <div
      role="progressbar"
      data-slot="progress-circle"
      {...state}
      className={className}
      {...props}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        fill="none"
        strokeWidth={strokeWidth}
      >
        <defs>
          <linearGradient id={paint}>
            <stop stopColor="currentColor" stopOpacity=".48" />
            <stop offset=".697" stopColor="currentColor" />
          </linearGradient>
        </defs>
        <circle cx="50%" cy="50%" r={radius} stroke="currentColor" />
        <circle
          cx="50%"
          cy="50%"
          r={radius}
          stroke={`url(#${paint})`}
          strokeLinecap={percent > 0 && percent < 100 ? "round" : "butt"}
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - percent}
          className={indicatorClassName}
        />
      </svg>
      <span>{children}</span>
    </div>
  )
}

export { Line, ProgressCircle }

export function Progress({
  label,
  value,
  max,
  variant = "bar",
  paused,
  showLabel = true,
  showValue = true,
  unit = "",
}: ProgressProps) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (100 * value) / max)) : 0
  return (
    <div className="smlee-progress-bar" data-ring={variant === "ring"}>
      {showLabel && (
        <span>
          {label}
          {paused && " · 일시정지"}
        </span>
      )}
      {variant === "ring" ? (
        <ProgressCircle
          size={96}
          strokeWidth={8}
          value={max > 0 ? pct : null}
          aria-label={label}
        >
          {showValue && (
            <strong>{max > 0 ? Math.round(pct) + "%" : "대기 중"}</strong>
          )}
        </ProgressCircle>
      ) : (
        <>
          {showValue && (
            <strong>{max > 0 ? Math.round(pct) + "%" : "대기 중"}</strong>
          )}
          <Line
            value={max > 0 ? pct : null}
            aria-label={label}
            aria-valuetext={max > 0 ? value + " / " + max + unit : "대기 중"}
          />
        </>
      )}
    </div>
  )
}
