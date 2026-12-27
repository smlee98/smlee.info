"use client"

import { AreaChart } from "@/components/ui/chart"

const data = [
  { label: "월", search: 41, referral: 18 },
  { label: "화", search: 58, referral: 26 },
  { label: "수", search: 54, referral: 30 },
  { label: "목", search: 76, referral: 48 },
  { label: "금", search: 91, referral: 52 },
]
const series = [
  {
    key: "search",
    label: "검색",
  },
  { key: "referral", label: "추천" },
]

export default function Example({
  stacked = false,
  dataset = "기본",
}: {
  stacked?: boolean
  dataset?: "기본" | "빈 데이터" | "불러오는 중" | "최근 3일"
} = {}) {
  return (
    <AreaChart
      stacked={stacked}
      loading={dataset === "불러오는 중"}
      data={
        dataset === "빈 데이터"
          ? []
          : dataset === "최근 3일"
            ? data.slice(-3)
            : data
      }
      series={series}
      unit="건"
      title="평일 유입 추이"
    />
  )
}
