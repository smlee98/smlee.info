"use client"

import { useState } from "react"

import { RadialChart } from "@/components/ui/chart"

const data = [
  { label: "문서", data: 100 },
  { label: "검색", data: 62 },
  { label: "대화", data: 38 },
]
const series = [
  {
    key: "data",
    label: "달성률",
  },
]

export default function Example() {
  const [selected, select] = useState<number>()
  return (
    <RadialChart
      data={data}
      series={series}
      selectedSlice={selected}
      onSliceSelect={select}
      title="기능별 목표 달성률"
      unit="%"
    />
  )
}
