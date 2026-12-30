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
  const values =
    value === "day"
      ? [1, 2, 3]
      : value === "week"
        ? [3, 5, 3, 4, 5, 6, 6]
        : [26, 27, 21, 48, 6]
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
        className="w-60 max-w-full"
      >
        <SegmentItem value="day">일별</SegmentItem>
        <SegmentItem className="flex-[1.2]" value="week">
          주별
        </SegmentItem>
        <SegmentItem className="flex-[1.35]" value="month">
          월별
        </SegmentItem>
      </Segment>
      <div aria-hidden className="flex h-14 w-full items-end gap-1">
        {values.map((v, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-md bg-(--ui-action,var(--primary))/70"
            style={{ height: (v / Math.max(...values)) * 100 + "%" }}
          />
        ))}
      </div>
      <div
        role="status"
        className="flex w-full items-baseline justify-between gap-2 tabular-nums"
      >
        <span className="text-[15px] font-medium">
          <span>{summary.label}</span> 완료{" "}
          <strong className="text-2xl">{summary.count}</strong>건
        </span>
        <span className="text-[13px] text-muted-foreground">
          {summary.range}
        </span>
      </div>
    </div>
  )
}
