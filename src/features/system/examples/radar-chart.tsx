"use client"

import { RadarChart } from "@/components/ui/chart"

const data = [
  { label: "사용성", traffic: 41, signups: 18 },
  { label: "속도", traffic: 58, signups: 26 },
  { label: "신뢰", traffic: 54, signups: 30 },
  { label: "시각", traffic: 76, signups: 48 },
  { label: "탐색", traffic: 91, signups: 52 },
]
const series = [
  {
    key: "traffic",
    label: "방문",
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
  { key: "signups", label: "신청", color: "#0d9f89" },
]

export default function Example() {
  return <RadarChart data={data} series={series} title="사용 경험 비교" />
}
