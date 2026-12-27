"use client"

import { useId, useState } from "react"
import { ArrowDownWideNarrow, Check, ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function Example({
  side = "bottom",
  align = "center",
}: {
  side?: "bottom" | "top" | "left" | "right"
  align?: "center" | "start" | "end"
} = {}) {
  const title = useId()
  const [sort, choose] = useState("최근 수정순")
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary">
          <ArrowDownWideNarrow />
          {sort}
          <ChevronDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        aria-labelledby={title}
        className="w-44 gap-0.5 rounded-[18px] p-1.5"
      >
        <PopoverTitle className="sr-only" id={title}>
          정렬 기준
        </PopoverTitle>
        {["최근 수정순", "이름순", "등록순"].map((item) => (
          <Button
            key={item}
            className="justify-between px-3 aria-pressed:bg-muted pointer-coarse:min-h-11"
            variant="ghost"
            aria-pressed={sort === item}
            onClick={() => {
              choose(item)
              setOpen(false)
            }}
          >
            {item}
            {sort === item && (
              <Check className="text-[var(--ui-secondary-fg,var(--primary))]" />
            )}
          </Button>
        ))}
      </PopoverContent>
    </Popover>
  )
}
