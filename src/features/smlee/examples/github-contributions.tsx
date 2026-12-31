"use client"

import { useState } from "react"

import { ContributionMap } from "@/features/smlee/components/github-contributions"

const days = Array.from({ length: 366 }, (_, i) => {
  const date = new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10)
  return {
    date,
    count: i === 59 ? 7 : i % 13 === 0 ? null : i % 5 === 0 ? 0 : i % 8,
  }
})
export default function Example() {
  const [month, set] = useState("2024-02")
  return (
    <ContributionMap
      days={days}
      end="2024-12-31"
      month={month}
      onMonth={set}
      onDay={() => {}}
    />
  )
}
