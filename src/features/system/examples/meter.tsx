"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Meter } from "@/components/ui/progress"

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
    <div className="grid w-full max-w-56 gap-2 text-sm">
      <span className="flex justify-between">
        저장 공간
        <span className="text-muted-foreground tabular-nums">
          {used}GB / 10GB
        </span>
      </span>
      <Meter
        min={0}
        max={10}
        low={7}
        high={9}
        optimum={1}
        value={Math.min(10, used)}
        className="h-2"
        aria-label="저장 공간"
        aria-valuetext={`10GB 중 ${used}GB 사용, ${balance}`}
      />
      <div className="mt-1 flex items-center justify-between gap-2">
        <span
          className={
            remaining <= 0
              ? "text-xs font-medium text-[var(--ui-error-text,var(--destructive))]"
              : remaining <= 2
                ? "text-xs font-medium text-amber-800 dark:text-amber-300"
                : "text-xs text-muted-foreground"
          }
        >
          {balance}
        </span>
        <Button
          size="sm"
          variant="secondary"

          onClick={() => setUsed(used > 10 ? 6 : used + 2)}
        >
          {used > 10 ? "초기화" : "2GB 추가"}
        </Button>
      </div>
    </div>
  )
}
