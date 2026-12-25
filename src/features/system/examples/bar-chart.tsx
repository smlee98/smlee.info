"use client"

import { BarChart } from "@/components/ui/chart"

const data = [
  { label: "월", added: 41, removed: -18 },
  { label: "화", added: 58, removed: -12 },
  { label: "수", added: 54, removed: -30 },
  { label: "목", added: 76, removed: -48 },
  { label: "금", added: 91, removed: -52 },
]
const series = [
  {
    key: "added",
    label: "추가",
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
  { key: "removed", label: "삭제", color: "#0d9f89" },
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
      unit="건"
      title="작업 증감"
    />
  )
}
