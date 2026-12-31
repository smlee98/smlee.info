"use client"

import { useState } from "react"

import { Calendar } from "@/features/smlee/components/calendar"

export default function Example({ sample }: { sample: string }) {
  const [month, setMonth] = useState(new Date(2027, 3, 1)),
    [start, setStart] = useState<Date>(),
    [end, setEnd] = useState<Date>()
  const range = sample === "range-calendar"
  return (
    <div className="smlee-calendar-sample">
      <strong>공연장 대관</strong>
      <Calendar
        label="대관 날짜"
        month={month}
        onMonthChange={setMonth}
        range={range}
        start={start}
        end={end}
        onSelect={(a, b) => {
          setStart(a)
          setEnd(b)
        }}
      />
      <output>
        {start?.toLocaleDateString("ko-KR")}
        {end &&
          "부터 " +
            end.toLocaleDateString("ko-KR") +
            "까지 " +
            (Math.round((end.getTime() - start!.getTime()) / 86400000) + 1) +
            "일"}
      </output>
    </div>
  )
}
