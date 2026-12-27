"use client"

import { useState } from "react"
import { differenceInCalendarDays } from "date-fns"

import type { DateRange } from "@/components/ui/calendar"
import { DateRangePicker } from "@/components/ui/date-picker"

export default function Example() {
  const [range, select] = useState<DateRange>()
  return (
    <div className="grid justify-items-center gap-2">
      <DateRangePicker value={range} onValueChange={select} />
      <output className="min-h-4 text-xs text-muted-foreground">
        {range?.to
          ? `총 ${differenceInCalendarDays(range.to, range.from) + 1}일`
          : range
            ? "종료일을 골라 주세요."
            : "시작일과 종료일을 고르세요."}
      </output>
    </div>
  )
}
