"use client"

import { useState } from "react"
import { differenceInCalendarDays } from "date-fns"

import { Calendar, type DateRange } from "@/components/ui/calendar"

export default function Example() {
  const [range, select] = useState<DateRange>({
    from: new Date(2026, 11, 20),
    to: new Date(2026, 11, 23),
  })
  return (
    <div className="grid justify-items-center gap-1">
      <Calendar mode="range" selected={range} onSelect={select} />
      <output className="min-h-4 text-xs text-muted-foreground">
        {range?.to
          ? `${differenceInCalendarDays(range.to, range.from) + 1}일 선택`
          : "마지막 날짜를 선택해 주세요."}
      </output>
    </div>
  )
}
