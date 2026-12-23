"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { useAnimatedValue } from "@/components/ui/lab-feedback"
import { Progress } from "@/components/ui/progress"

export default function Example({
  start = 60,
}: {
  start?: 60 | 0 | 20 | 40 | 80 | 100
} = {}) {
  const [value, setValue] = useState<number | null>(start)
  const sample = useAnimatedValue(value ?? 0)
  return (
    <div className="grid w-full max-w-64 gap-2 text-sm">
      <div className="flex items-center justify-between">
        <span>업로드</span>
        <span>{value === null ? "준비 중" : Math.round(sample) + "%"}</span>
      </div>
      <Progress
        indicatorClassName="motion-safe:transition-none!"
        aria-label="업로드"
        aria-valuenow={value ?? undefined}
        value={value === null ? null : sample}
      />
      <Button
        className="justify-self-center"
        size="sm"
        variant="ghost"
        onClick={() =>
          setValue(value === 100 ? null : Math.min(100, (value ?? 0) + 20))
        }
      >
        {value === 100 ? "다시 시작" : "다음 단계"}
      </Button>
    </div>
  )
}
