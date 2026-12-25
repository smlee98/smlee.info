"use client"

import { ComposedChart } from "@/components/ui/chart"

const data = [
  { label: "월", received: 41, resolved: 18 },
  { label: "화", received: 58, resolved: 26 },
  { label: "수", received: 54, resolved: 30 },
  { label: "목", received: 76, resolved: 48 },
  { label: "금", received: 91, resolved: 52 },
]
const series = [
  {
    key: "received",
    label: "접수",
    kind: "bar" as const,
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
  { key: "resolved", label: "해결", kind: "line" as const, color: "#0d9f89" },
]

export default function Example() {
  return (
    <ComposedChart
      data={data}
      series={series}
      unit="건"
      title="문의 접수와 해결"
    />
  )
}
