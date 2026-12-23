"use client"

import { useState } from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CheckResult } from "@/components/ui/lab-feedback"

export default function Example({
  variant = "ring",
}: { variant?: "ring" | "pop" } = {}) {
  const [run, replay] = useState(0)
  const [previous, setPrevious] = useState(variant)
  // Stay still on mount, but show the new motion when the visitor selects it.
  if (previous !== variant) {
    setPrevious(variant)
    replay(run + 1)
  }
  return (
    <div className="grid justify-items-center gap-3 text-center">
      <div className={!run ? "[&_*]:animate-none!" : undefined}>
        <CheckResult key={run} variant={variant} />
      </div>
      <strong className="text-sm font-semibold">업로드를 마쳤어요</strong>
      <Button
        variant="ghost"
        size="sm"
        className="motion-reduce:hidden [[data-ui-motion=reduce]_&]:hidden"
        onClick={() => replay((n) => n + 1)}
      >
        <RotateCcw aria-hidden /> 모션 재생
      </Button>
    </div>
  )
}
