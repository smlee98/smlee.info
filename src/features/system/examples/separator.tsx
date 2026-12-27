"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export default function Example() {
  const [annual, setAnnual] = useState(false)
  return (
    <div className="w-full max-w-56 text-sm tabular-nums">
      <div
        role="group"
        aria-label="이용권 선택"
        className="flex items-center gap-2"
      >
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 px-1 text-muted-foreground aria-pressed:bg-muted aria-pressed:font-semibold aria-pressed:text-foreground"
          aria-pressed={!annual}
          onClick={() => setAnnual(false)}
        >
          월간 이용권
        </Button>
        <Separator
          orientation="vertical"
          className="h-4 data-vertical:self-center"
        />
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 px-1 text-muted-foreground aria-pressed:bg-muted aria-pressed:font-semibold aria-pressed:text-foreground"
          aria-pressed={annual}
          onClick={() => setAnnual(true)}
        >
          연간 이용권
        </Button>
      </div>
      <Separator decorative={false} className="my-3" />
      <div className="flex h-8 items-center justify-between px-2 font-semibold">
        <span>합계</span>
        <span role="status">{annual ? "99,000원" : "9,900원"}</span>
      </div>
    </div>
  )
}
