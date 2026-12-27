"use client"

import { useId } from "react"

import { cn } from "@/lib/utils"

type ProgressProps = Omit<React.ComponentProps<"div">, "role"> & {
  value?: number | null
  max?: number
  indicatorClassName?: string
}

function progressState(value: ProgressProps["value"], maximum = 100) {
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
export function Progress({
  value,
  max,
  className,
  indicatorClassName,
  ...props
}: ProgressProps) {
  const state = progressState(value, max)
  const percent = ((state["aria-valuenow"] ?? 0) / state["aria-valuemax"]) * 100
  return (
    <div
      data-slot="progress"
      role="progressbar"
      {...state}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-foreground/10",
        className
      )}
      {...props}
    >
      <div
        data-slot="progress-indicator"
        className={cn(
          "h-full origin-left rounded-full bg-[var(--ui-action,var(--primary))] before:block before:h-full before:rounded-full before:bg-linear-to-r before:from-white/45 before:to-transparent before:to-70% motion-safe:transition-transform motion-safe:duration-[900ms] motion-safe:ease-[cubic-bezier(.215,.61,.355,1)] rtl:origin-right",
          state["data-state"] === "indeterminate" && "w-full",
          indicatorClassName
        )}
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
export function ProgressCircle({
  value,
  max,
  size = 40,
  strokeWidth = 3,
  className,
  indicatorClassName,
  children,
  ...props
}: ProgressProps & { size?: number; strokeWidth?: number }) {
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
      className={cn(
        "relative inline-grid shrink-0 place-items-center text-xs tabular-nums",
        className
      )}
      {...props}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        className={cn(
          "col-start-1 row-start-1 -rotate-90",
          state["aria-valuenow"] === undefined && "motion-safe:animate-spin"
        )}
        fill="none"
        strokeWidth={strokeWidth}
      >
        <defs>
          <linearGradient
            id={paint}
            className="text-[color:var(--ui-action,var(--primary))]"
          >
            <stop stopColor="currentColor" stopOpacity=".48" />
            <stop offset=".697" stopColor="currentColor" />
          </linearGradient>
        </defs>
        <circle
          cx="50%"
          cy="50%"
          r={radius}
          stroke="currentColor"
          className="text-foreground/10"
        />
        <circle
          cx="50%"
          cy="50%"
          r={radius}
          stroke={`url(#${paint})`}
          strokeLinecap={percent > 0 && percent < 100 ? "round" : "butt"}
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - percent}
          className={cn(
            "text-[color:var(--ui-action,var(--primary))] motion-safe:transition-[stroke-dashoffset] motion-safe:duration-[900ms] motion-safe:ease-[cubic-bezier(.215,.61,.355,1)]",
            percent === 0 && "invisible",
            indicatorClassName
          )}
        />
      </svg>
      <span className="col-start-1 row-start-1">{children}</span>
    </div>
  )
}
export function Meter({ className, ...props }: React.ComponentProps<"meter">) {
  return (
    <meter
      data-slot="meter"
      className={cn(
        "h-4 w-full appearance-none overflow-hidden rounded-full bg-transparent [-webkit-appearance:none] [&::-webkit-meter-bar]:h-full [&::-webkit-meter-bar]:rounded-full [&::-webkit-meter-bar]:border-0 [&::-webkit-meter-bar]:bg-foreground/10 [&::-webkit-meter-bar]:bg-none [&::-webkit-meter-bar]:shadow-none [&::-webkit-meter-even-less-good-value]:bg-red-500 [&::-webkit-meter-even-less-good-value]:bg-none [&::-webkit-meter-inner-element]:block [&::-webkit-meter-inner-element]:h-full [&::-webkit-meter-optimum-value]:rounded-full [&::-webkit-meter-optimum-value]:bg-[var(--ui-action,var(--primary))] [&::-webkit-meter-optimum-value]:bg-none [&::-webkit-meter-suboptimum-value]:bg-amber-500 [&::-webkit-meter-suboptimum-value]:bg-none",
        className
      )}
      {...props}
    />
  )
}
