"use client"

import { useState } from "react"

import { DatePicker } from "@/components/ui/date-picker"

export default function Example() {
  const [date, select] = useState("2026-12-23")
  return (
    <div className="grid w-full max-w-60 gap-2">
      <p className="text-sm font-medium">회의실 예약</p>
      <DatePicker
        label="예약일"
        value={date}
        onValueChange={select}
        min="2026-12-21"
        max="2026-12-31"
      />
      <p className="text-xs text-muted-foreground">
        12월 21일부터 31일까지 예약할 수 있어요.
      </p>
    </div>
  )
}
