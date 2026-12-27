"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { ColorSwatchPicker, swatchInk } from "@/components/ui/color-picker"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function Example() {
  const [value, select] = useState("#1585ee")
  const ink = swatchInk(value)
  const style = { backgroundColor: value, color: ink }
  return (
    <div className="grid justify-items-center gap-4">
      <ColorSwatchPicker value={value} onValueChange={select} />
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            data-preview-color
            style={style}
          >
            미리보기
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label="색 조합 미리보기" className="w-56 gap-3">
          <p className="rounded-xl p-3 text-lg font-semibold" style={style}>
            오늘의 기록
          </p>
          <dl className="grid grid-cols-[1fr_auto] gap-1 text-xs">
            <dt className="text-muted-foreground">배경색</dt>
            <dd className="font-mono">{value.toUpperCase()}</dd>
            <dt className="text-muted-foreground">글자색</dt>
            <dd>{ink === "#fff" ? "흰색" : "검정"}</dd>
          </dl>
        </PopoverContent>
      </Popover>
    </div>
  )
}
