"use client"

import { useState } from "react"

import { DatePicker } from "@/features/smlee/components/date-picker"

export default function Example({ sample }: { sample: string }) {
  const range = sample === "date-range-picker",
    [start, setStart] = useState(new Date(2028, 1, 29)),
    [end, setEnd] = useState<Date | undefined>(
      range ? new Date(2028, 2, 3) : undefined
    )
  return (
    <div className="smlee-date-picker-photos">
      <DatePicker
        label={range ? "사진을 찍은 기간" : "사진을 찍은 날짜"}
        start={start}
        end={end}
        range={range}
        onChange={(a, b) => {
          setStart(a)
          setEnd(b)
        }}
      />
      <output>
        검색 범위 {start.toLocaleDateString("ko-KR")}
        {end && " ~ " + end.toLocaleDateString("ko-KR")}
      </output>
    </div>
  )
}
