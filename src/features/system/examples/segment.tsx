"use client"

import { useState } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const periods = {
  day: { label: "하루", range: "12.23", count: 6 },
  week: { label: "최근 7일", range: "12.17–12.23", count: 32 },
  month: { label: "최근 30일", range: "11.24–12.23", count: 128 },
}

export default function Example() {
  const [value, setValue] = useState<keyof typeof periods>("week")
  const summary = periods[value]
  return (
    <div className="flex flex-col items-center gap-2">
      <ToggleGroup
        type="single"
        aria-label="기간"
        value={value}
        onValueChange={(v) => {
          if (v === "day" || v === "week" || v === "month") setValue(v)
        }}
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
      <div role="status" className="grid gap-1 text-center tabular-nums">
        <span className="text-sm font-medium">
          <span>{summary.label}</span> · 완료 {summary.count}건
        </span>
        <span className="text-xs text-muted-foreground">{summary.range}</span>
      </div>
    </div>
  )
}
