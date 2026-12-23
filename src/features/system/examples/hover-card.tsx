"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <HoverCard
      open={open}
      onOpenChange={setOpen}
      openDelay={240}
      closeDelay={100}
    >
      <HoverCardTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label="이승민 프로필"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          이승민
        </Button>
      </HoverCardTrigger>
      <HoverCardContent className="flex w-60 items-center gap-2 rounded-3xl p-3">
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-full bg-muted"
        >
          승
        </span>
        <div>
          <p className="text-sm font-semibold">이승민</p>
          <p className="text-xs text-muted-foreground">프론트엔드 엔지니어</p>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
