"use client"

import { RadarChart } from "@/components/ui/chart"

const data = [
  { label: "사용성", before: 72, after: 88 },
  { label: "속도", before: 65, after: 90 },
  { label: "서비스 신뢰도", before: 84, after: 86 },
  { label: "정보 가독성", before: 80, after: 92 },
  { label: "화면 탐색 편의성", before: 58, after: 82 },
]
const series = [
  {
    key: "before",
    label: "개편 전",
  },
  { key: "after", label: "개편 후" },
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
