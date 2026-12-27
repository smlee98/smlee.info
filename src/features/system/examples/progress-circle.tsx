"use client"

import { useRef } from "react"

import { useAnimatedValue } from "@/components/ui/lab-feedback"
import { ProgressCircle } from "@/components/ui/progress"

export default function Example({
  percent = 60,
  weight = 4,
  size = 56,
  indeterminate = false,
}: {
  percent?: 60 | 0 | 25 | 80 | 100
  weight?: 4 | 2 | 6
  size?: 56 | 48 | 72 | 88
  indeterminate?: boolean
} = {}) {
  const node = useRef<HTMLDivElement>(null)
  const sample = useAnimatedValue(percent, 900, undefined, node)
  return (
    <div ref={node} className="flex items-center gap-5">
      <ProgressCircle
        size={size}
        strokeWidth={weight}
        indicatorClassName="motion-safe:transition-none!"
        value={indeterminate ? null : sample}
        aria-label="월간 목표 달성률"
        aria-valuenow={indeterminate ? undefined : percent}
      >
        {indeterminate ? "대기" : Math.round(sample) + "%"}
      </ProgressCircle>
      <div className="text-sm font-medium">
        월간 목표
        <p className="text-xs text-muted-foreground tabular-nums">
          {indeterminate
            ? "현황을 확인하고 있어요."
            : "20개 중 " + Math.round(sample / 5) + "개 완료"}
        </p>
      </div>
    </div>
  )
}
