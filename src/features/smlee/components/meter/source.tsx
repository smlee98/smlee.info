// Adapted from src/components/ui/progress.tsx
"use client"

import type { MeterProps } from "./props"

import "./style.css"

function Scale({ className, ...props }: React.ComponentProps<"meter">) {
  return <meter data-slot="meter" className={className} {...props} />
}

export { Scale }

export function Meter({
  label,
  value,
  limit,
  unit,
  warningAt = limit * 0.8,
}: MeterProps) {
  const excess = value > limit,
    valid = limit > 0
  return (
    <div
      className="smlee-meter"
      data-state={excess ? "error" : value >= warningAt ? "warning" : "normal"}
    >
      <div>
        <span>{label}</span>
        <strong>
          {value}
          {unit} / {limit}
          {unit}
        </strong>
      </div>
      <Scale
        min={0}
        max={valid ? limit : 1}
        value={valid ? Math.min(limit, value) : 0}
        aria-label={label}
      />
      <span>
        {!valid
          ? "한도를 설정해 주세요"
          : excess
            ? value - limit + unit + " 초과"
            : limit - value + unit + " 남음"}
      </span>
    </div>
  )
}
