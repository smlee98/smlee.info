"use client"

import { useState } from "react"

import { DatePicker } from "@/components/ui/date-picker"

export default function Example() {
  const [date, select] = useState("2026-12-23")
  return <DatePicker label="예약일" value={date} onValueChange={select} />
}
