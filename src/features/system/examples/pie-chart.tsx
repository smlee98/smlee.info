"use client"

import { useState } from "react"

import { PieChart } from "@/components/ui/chart"

const data = [
  { label: "문서", data: 116 },
  { label: "검색", data: 58 },
  { label: "대화", data: 26 },
]
const series = [
  {
    key: "data",
    label: "사용",
  },
]

export default function Example() {
  const [selected, select] = useState<number>()
  const total = data.reduce((sum, item) => sum + item.data, 0)
  return (
    <PieChart
      data={data}
      series={series}
      title={"기능별 이용 비중 · 전체 " + total + "건"}
      unit="건"
      selectedSlice={selected}
      onSliceSelect={select}
    />
  )
}
