"use client"

import { BarChart } from "@/components/ui/chart"

const data = [
  { label: "월", traffic: 41, signups: 18 },
  { label: "화", traffic: 58, signups: -12 },
  { label: "수", traffic: 54, signups: 30 },
  { label: "목", traffic: 76, signups: 48 },
  { label: "금", traffic: 91, signups: 52 },
]
const series = [
  {
    key: "traffic",
    label: "추가",
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
  { key: "signups", label: "순증", color: "#0d9f89" },
]

export default function Example({
  stacked = false,
  dataset = "기본",
}: { stacked?: boolean; dataset?: "기본" | "빈 데이터" | "불러오는 중" } = {}) {
  return (
    <BarChart
      stacked={stacked}
      loading={dataset === "불러오는 중"}
      data={dataset === "빈 데이터" ? [] : data}
      series={series}
      title="작업 추가와 순증"
    />
  )
}
