"use client"

import { useRef, useState } from "react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { useAnimatedValue } from "@/components/ui/lab-feedback"
import { Progress, ProgressCircle } from "@/components/ui/progress"
import { Button } from "@/components/sml/button"
import { Segment, SegmentItem } from "@/components/sml/segment"

export function FileProgress({
  initial = "line",
  percent,
  color,
  weight = 4,
  start = 60,
  size = 8,
  indeterminate = false,
  onEdit,
  onTransfer,
}: {
  initial?: "line" | "circle" | "ring"
  percent?: number
  color?: string
  weight?: 4 | 2 | 6
  start?: 60 | 0 | 20 | 40 | 80 | 100
  size?: number
  indeterminate?: boolean
  onTransfer?: (next: number) => Promise<void>
  onEdit?: (next: { start: number; indeterminate: boolean }) => void
} = {}) {
  const [local, setValue] = useState<number | null>(
    indeterminate ? null : (percent ?? start)
  )
  const [shape, setShape] = useState(initial === "line" ? "line" : "circle")
  const [paused, setPaused] = useState(false)
  const value = onEdit ? (indeterminate ? null : (percent ?? start)) : local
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
  const figure = value === null ? "준비 중" : Math.round(sample) + "%"
  const circle = shape === "circle"
  return (
    <div
      ref={node}
      style={{ "--ui-action": color } as React.CSSProperties}
      className="grid w-full max-w-72 gap-4 text-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <strong className="text-lg">여행 사진.zip</strong>
        <span role="status" className="text-[13px] text-muted-foreground">
          {value === 100 ? "업로드 완료" : paused ? "일시 정지" : "업로드"}
        </span>
      </div>
      <div className="grid min-h-24 place-items-center">
        {circle ? (
          <ProgressCircle
            value={value === null ? null : sample}
            size={size > 12 ? size : 88}
            strokeWidth={weight}
            aria-label="업로드"
            aria-valuenow={value ?? undefined}
            indicatorClassName="motion-safe:transition-none!"
          >
            <span className="text-lg font-semibold">{figure}</span>
          </ProgressCircle>
        ) : (
          <div className="grid w-full gap-2">
            <span className="text-3xl font-semibold tabular-nums">
              {figure}
            </span>
            <Progress
              style={{ height: size <= 12 ? size : 8 }}
              value={value === null ? null : sample}
              aria-label="업로드"
              aria-valuenow={value ?? undefined}
              indicatorClassName="motion-safe:transition-none!"
            />
          </div>
        )}
      </div>
      <Segment
        className="w-full"
        aria-label="진행 표시"
        type="single"
        value={shape}
        onValueChange={(next) => {
          if (next) setShape(next)
        }}
      >
        <SegmentItem value="line">막대</SegmentItem>
        <SegmentItem value="circle">원형</SegmentItem>
      </Segment>
      {failed && (
        <p
          className="text-xs text-[var(--ui-error-text,var(--destructive))]"
          role="alert"
        >
          전송이 멈췄어요. 이어서 다시 시도해 주세요.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {value !== 100 && (
          <Button variant="secondary" onClick={() => setPaused(!paused)}>
            {paused ? "재개" : "일시 정지"}
          </Button>
        )}
        <Button disabled={paused} loading={pending} onClick={advance}>
          {failed ? "재시도" : value === 100 ? "다시 시작" : "20% 더 전송"}
        </Button>
      </div>
      {initial === "ring" && (
        <label className="grid gap-2">
          진행률
          <input
            type="range"
            min={0}
            max={100}
            value={value ?? 0}
            disabled={paused || pending}
            onChange={(e) => {
              const next = Number(e.target.value)
              if (onEdit) onEdit({ start: next, indeterminate: false })
              else setValue(next)
            }}
            className="accent-primary"
          />
        </label>
      )}
    </div>
  )
}
