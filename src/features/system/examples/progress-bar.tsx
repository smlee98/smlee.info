"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { useAnimatedValue } from "@/components/ui/lab-feedback"
import { Progress } from "@/components/ui/progress"

export default function Example({
  start = 60,
  size = 8,
  indeterminate = false,
  onEdit,
}: {
  start?: 60 | 0 | 20 | 40 | 80 | 100
  size?: 8 | 4 | 12
  indeterminate?: boolean
  onEdit?: (next: { start: number; indeterminate: boolean }) => void
} = {}) {
  const [local, setValue] = useState<number | null>(
    indeterminate ? null : start
  )
  const value = onEdit ? (indeterminate ? null : start) : local
  const sample = useAnimatedValue(value ?? 0)
  return (
    <div className="grid w-full max-w-64 gap-2 text-sm">
      <div className="flex items-center justify-between">
        <span>업로드</span>
        <span>{value === null ? "준비 중" : Math.round(sample) + "%"}</span>
      </div>
      <Progress
        style={{ height: size }}
        indicatorClassName="motion-safe:transition-none!"
        aria-label="업로드"
        aria-valuenow={value ?? undefined}
        value={value === null ? null : sample}
      />
      <Button
        className="justify-self-center"
        size="sm"
        variant="ghost"
        onClick={() => {
          const next = value === 100 ? null : Math.min(100, (value ?? 0) + 20)
          if (onEdit)
            onEdit({ start: next ?? start, indeterminate: next === null })
          else setValue(next)
        }}
      >
        {value === 100 ? "다시 시작" : "다음 단계"}
      </Button>
    </div>
  )
}
