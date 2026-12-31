"use client"

import { useState } from "react"

import { Segment } from "@/features/smlee/components/segment"

export default function Example() {
  const [range, setRange] = useState("하루")
  const values =
    range === "하루"
      ? [2, 6, 8, 7, 5]
      : range === "한 주"
        ? [12, 26, 17, 24, 19]
        : [53, 88, 70, 95, 84]
  return (
    <div className="smlee-segment-books">
      <strong>도서 대출량</strong>
      <Segment
        label="집계 기간"
        value={range}
        onChange={setRange}
        equalWidth
        options={["하루", "한 주", "한 달"].map((id) => ({ id, label: id }))}
      />
      <output>
        {range} 동안 {values.reduce((a, b) => a + b)}권
      </output>
      <svg
        viewBox="0 0 300 100"
        role="img"
        aria-label={values.join(", ") + "권"}
      >
        {values.map((n, i) => (
          <rect
            key={i}
            x={i * 60 + 10}
            y={100 - n}
            width={38}
            height={n}
            rx={4}
            fill="var(--smlee-action-primary)"
          />
        ))}
      </svg>
    </div>
  )
}
