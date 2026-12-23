"use client"

import { PieChart } from "@/components/ui/chart"

const data = [
  { label: "문서", data: 58 },
  { label: "검색", data: 29 },
  { label: "챗", data: 13 },
]
const series = [
  {
    key: "data",
    label: "비율",
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
]

export default function Example() {
  return <PieChart data={data} series={series} title="기능별 이용률" unit="%" />
}
