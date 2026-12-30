"use client"

import { useState } from "react"

import { Meter } from "@/components/ui/progress"
import { Button } from "@/components/sml/button"

export default function Example() {
  const [used, setUsed] = useState(6)
  const remaining = 10 - used
  const balance =
    remaining < 0
      ? -remaining + "GB 초과"
      : remaining === 0
        ? "한도 도달"
        : remaining + "GB 남음"
  return (
    <div className="grid w-full max-w-72 gap-3 text-sm">
      <span className="flex justify-between">
        <strong className="text-lg">저장 공간</strong>
        <span className="text-muted-foreground tabular-nums">
          <strong className="text-3xl text-foreground">{used}</strong> / 10GB
        </span>
      </span>
      <div className="relative grid gap-1">
        <Meter
          min={0}
          max={10}
          low={7}
          high={9}
          optimum={1}
          value={Math.min(10, used)}
          className="h-3"
          aria-label="저장 공간"
          aria-valuetext={`10GB 중 ${used}GB 사용, ${balance}`}
        />
        <div className="flex justify-between text-[13px] text-muted-foreground">
          <span>0GB</span>
          <span>한도 10GB</span>
        </div>
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span
          className={
            remaining <= 0
              ? "text-[13px] font-medium text-[var(--ui-error-text,var(--destructive))]"
              : remaining <= 2
                ? "text-[13px] font-medium text-amber-800 dark:text-amber-300"
                : "text-xs text-muted-foreground"
          }
        >
          {balance}
        </span>
        <Button
          variant="secondary"

          onClick={() => setUsed(used > 10 ? 6 : used + 2)}
        >
          {used > 10 ? "초기화" : "2GB 추가"}
        </Button>
      </div>
    </div>
  )
}
