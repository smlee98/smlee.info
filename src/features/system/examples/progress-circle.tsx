"use client"

import { useAnimatedValue } from "@/components/ui/lab-feedback"
import { ProgressCircle } from "@/components/ui/progress"

export default function Example({
  percent = 60,
  weight = 4,
}: { percent?: 60 | 0 | 25 | 80 | 100; weight?: 4 | 2 | 6 } = {}) {
  const sample = useAnimatedValue(percent)
  return (
    <div className="flex items-center gap-5">
      <ProgressCircle
        size={56}
        strokeWidth={weight}
        indicatorClassName="motion-safe:transition-none!"
        value={sample}
        aria-label="월간 목표 달성률"
        aria-valuenow={percent}
      >
        {Math.round(sample)}%
      </ProgressCircle>
      <div className="text-sm font-medium">
        월간 목표
        <p className="text-xs text-muted-foreground">
          20개 중 {Math.round(percent / 5)}개 완료
        </p>
      </div>
    </div>
  )
}
