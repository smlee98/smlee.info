"use client"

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
  return (
    <TooltipProvider delayDuration={delay}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="tertiary" size="icon-lg" aria-label="자동 저장">
            <CloudCheck className="size-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side={side}>편집할 때마다 저장해요.</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
