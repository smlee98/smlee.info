"use client"

import { useState } from "react"

import { Calendar } from "@/components/ui/calendar"

export default function Example() {
  const [date, select] = useState(new Date(2026, 11, 23))
  return (
    <div className="grid w-full justify-items-center gap-2">
      <Calendar selected={date} onSelect={select} />
      <output className="text-xs text-muted-foreground tabular-nums">
        선택일 ·{" "}
        {date.toLocaleDateString("ko-KR", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </output>
    </div>
  )
}
