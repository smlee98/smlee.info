"use client"

import { useState } from "react"
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export default function Example() {
  const [align, setAlign] = useState<"left" | "center" | "right">("left")
  return (
    <div className="grid justify-items-center gap-3">
      <ToggleGroup
        type="single"
        aria-label="문단 정렬"
        value={align}
        onValueChange={(value) => {
          if (value) setAlign(value as typeof align)
        }}
      >
        <ToggleGroupItem value="left" aria-label="왼쪽">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="가운데">
          <AlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="오른쪽">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>
      <p
        className="w-52 max-w-full rounded-xl border bg-card px-3 py-2.5 text-[13px] leading-5 break-keep text-foreground"
        style={{ textAlign: align }}
      >
        팀 문서를 한곳에서 정리해요.
      </p>
    </div>
  )
}
