"use client"

import { RadarChart } from "@/components/ui/chart"

const data = [
  { label: "사용성", before: 72, after: 88 },
  { label: "속도", before: 65, after: 90 },
  { label: "신뢰", before: 84, after: 86 },
  { label: "가독성", before: 80, after: 92 },
  { label: "탐색", before: 58, after: 82 },
]
const series = [
  {
    key: "before",
    label: "개편 전",
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
  { key: "after", label: "개편 후", color: "#0d9f89" },
]

export default function Example() {
  return (
    <RadarChart
      data={data}
      series={series}
      title="사용 경험 비교 (100점 만점)"
      radarMax={100}
      unit="점"
    />
  )
}
