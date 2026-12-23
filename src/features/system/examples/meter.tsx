"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Meter } from "@/components/ui/progress"

export default function Example() {
  const [used, setUsed] = useState(6)
  return (
    <div className="grid w-full max-w-56 gap-2 text-sm">
      <span className="flex justify-between">
        저장 공간
        <span className="text-muted-foreground tabular-nums">
          {used} / 10 GB
        </span>
      </span>
      <Meter
        min={0}
        max={10}
        low={7}
        high={9}
        optimum={1}
        value={used}
        aria-label="저장 공간"
        aria-valuetext={`10GB 중 ${used}GB 사용`}
      />
      <Button
        size="xs"
        variant="secondary"
        className="mt-1 justify-self-start"
        onClick={() => setUsed(used >= 10 ? 6 : used + 2)}
      >
        {used >= 10 ? "초기화" : "2GB 추가"}
      </Button>
    </div>
  )
}
