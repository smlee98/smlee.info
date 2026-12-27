"use client"

import { useRef, useState } from "react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Button } from "@/components/ui/button"
import { useAnimatedValue } from "@/components/ui/lab-feedback"
import { Progress } from "@/components/ui/progress"

export default function Example({
  start = 60,
  size = 8,
  indeterminate = false,
  onEdit,
  onTransfer,
}: {
  start?: 60 | 0 | 20 | 40 | 80 | 100
  size?: 8 | 4 | 12
  indeterminate?: boolean
  onTransfer?: (next: number) => Promise<void>
  onEdit?: (next: { start: number; indeterminate: boolean }) => void
} = {}) {
  const [local, setValue] = useState<number | null>(
    indeterminate ? null : start
  )
  const value = onEdit ? (indeterminate ? null : start) : local
  const node = useRef<HTMLDivElement>(null)
  const sample = useAnimatedValue(value ?? 0, 900, undefined, node)
  const { pending, run } = useSingleRequest()
  const [failedAt, setFailedAt] = useState<number | null | undefined>()
  const failed = failedAt === value
  async function advance() {
    const next = value === 100 ? null : Math.min(100, (value ?? 0) + 20)
    const result = await run(() =>
      next === null ? undefined : onTransfer?.(next)
    )
    if (!result) return
    if (!result.ok) {
      setFailedAt(value)
      return
    }
    setFailedAt(undefined)
    if (onEdit) onEdit({ start: next ?? start, indeterminate: next === null })
    else setValue(next)
  }
  return (
    <div ref={node} className="grid w-full max-w-64 gap-2 text-sm">
      <div className="flex items-center justify-between">
        <span>{value === 100 ? "업로드 완료" : "업로드"}</span>
        <span className="tabular-nums">
          {value === null ? "준비 중" : Math.round(sample) + "%"}
        </span>
      </div>
      <Progress
        style={{ height: size }}
        indicatorClassName="motion-safe:transition-none!"
        aria-label="업로드"
        aria-valuenow={value ?? undefined}
        value={value === null ? null : sample}
      />
      {failed && (
        <p
          className="text-xs text-[var(--ui-error-text,var(--destructive))]"
          role="alert"
        >
          전송이 멈췄어요. 이어서 다시 시도해 주세요.
        </p>
      )}
      <Button
        className="justify-self-center"
        size="sm"
        variant="ghost"
        onClick={advance}
        loading={pending}
      >
        {failed ? "재시도" : value === 100 ? "다시 시작" : "다음 단계"}
      </Button>
    </div>
  )
}
