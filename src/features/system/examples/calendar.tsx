"use client"

import { useState } from "react"

import { Calendar } from "@/components/ui/calendar"

export default function Example() {
  const [date, select] = useState(new Date(2026, 11, 23))
  return <Calendar selected={date} onSelect={select} />
}
