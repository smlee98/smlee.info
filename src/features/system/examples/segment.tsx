"use client"

import { useState } from "react"

import { Segment, SegmentItem } from "@/components/sml/segment"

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
      <Segment
        type="single"
        aria-label="기간"
        value={value}
        onValueChange={(v) => {
          if (v === "day" || v === "week" || v === "month") setValue(v)
        }}
        data-period={value}
        className="w-60"
      >
        <SegmentItem value="day">일별</SegmentItem>
        <SegmentItem value="week">주별</SegmentItem>
        <SegmentItem value="month">월별</SegmentItem>
      </Segment>
      <div
        role="status"
        className="flex w-full items-baseline justify-between gap-2 tabular-nums"
      >
        <span className="text-sm font-medium">
          <span>{summary.label}</span> · 완료{" "}
          <strong className="text-lg">{summary.count}</strong>건
        </span>
        <span className="text-xs text-muted-foreground">{summary.range}</span>
      </div>
    </div>
  )
}
