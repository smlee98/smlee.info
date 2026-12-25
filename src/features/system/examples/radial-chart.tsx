"use client"

import { RadialChart } from "@/components/ui/chart"

const data = [
  { label: "문서", data: 84 },
  { label: "검색", data: 62 },
  { label: "대화", data: 38 },
]
const series = [
  {
    key: "data",
    label: "달성률",
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
]

export default function Example() {
  return (
    <RadialChart
      data={data}
      series={series}
      title="기능별 목표 달성률"
      unit="%"
    />
  )
}
