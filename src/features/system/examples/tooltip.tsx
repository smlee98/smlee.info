"use client"

import { useRef, useState } from "react"
import { CloudCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function Example({
  side = "top",
  delay = 0,
}: { side?: "top" | "right" | "bottom" | "left"; delay?: 0 | 300 | 700 } = {}) {
  const [open, setOpen] = useState(false)
  const tap = useRef<boolean | null>(null)
  return (
    <div className="flex w-full max-w-56 items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-4 py-2">
      <div className="grid gap-1 text-left">
        <p className="text-sm font-medium">주간 회의록</p>
        <p className="text-xs text-muted-foreground">저장됨</p>
      </div>
      <TooltipProvider delayDuration={delay}>
        <Tooltip open={open} onOpenChange={setOpen}>
          <TooltipTrigger asChild>
            <Button
              variant="tertiary"
              size="icon"
              aria-label="자동 저장"
              onPointerDown={(e) => {
                tap.current = e.pointerType === "touch" ? !open : null
              }}
              onPointerCancel={() => {
                tap.current = null
              }}
              onClick={(e) => {
                if (tap.current === null || !e.detail) return
                // Radix normally dismisses the tooltip on click. A touch has no preceding hover.
                e.preventDefault()
                setOpen(tap.current)
                tap.current = null
              }}
            >
              <CloudCheck className="size-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side={side}>편집할 때마다 저장해요.</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}
