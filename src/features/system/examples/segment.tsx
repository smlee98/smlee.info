"use client"

import { useState } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export default function Example() {
  const [value, setValue] = useState("week")
  return (
    <div className="flex flex-col items-center gap-2">
      <ToggleGroup
        type="single"
        aria-label="기간"
        value={value}
        onValueChange={(v) => v && setValue(v)}
        data-period={value}
        spacing={1}
        className="relative isolate grid w-48 grid-cols-3 rounded-[14px] bg-muted p-1 before:absolute before:inset-y-1 before:start-1 before:-z-10 before:w-[calc((100%_-_1rem)/3)] before:rounded-[10px] before:bg-card before:shadow-sm before:transition-transform before:duration-250 before:ease-out data-[period=month]:before:translate-x-[calc(200%_+_8px)] data-[period=week]:before:translate-x-[calc(100%_+_4px)] motion-reduce:before:transition-none"
      >
        <ToggleGroupItem
          value="day"
          className="h-8 rounded-[10px] bg-transparent text-xs text-muted-foreground hover:bg-transparent data-[state=on]:bg-transparent data-[state=on]:text-foreground"
        >
          일별
        </ToggleGroupItem>
        <ToggleGroupItem
          value="week"
          className="h-8 rounded-[10px] bg-transparent text-xs text-muted-foreground hover:bg-transparent data-[state=on]:bg-transparent data-[state=on]:text-foreground"
        >
          주별
        </ToggleGroupItem>
        <ToggleGroupItem
          value="month"
          className="h-8 rounded-[10px] bg-transparent text-xs text-muted-foreground hover:bg-transparent data-[state=on]:bg-transparent data-[state=on]:text-foreground"
        >
          월별
        </ToggleGroupItem>
      </ToggleGroup>
      <span role="status" className="text-sm text-muted-foreground">
        {value === "day" ? "오늘" : value === "week" ? "최근 7일" : "최근 30일"}
      </span>
    </div>
  )
}
