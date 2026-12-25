"use client"

import { ChartTooltip, LineChart } from "@/components/ui/chart"

const data = [
  { label: "월", traffic: 41, signups: 18 },
  { label: "화", traffic: 58, signups: 26 },
  { label: "수", traffic: 54, signups: 30 },
  { label: "목", traffic: 76, signups: 48 },
  { label: "금", traffic: 91, signups: 52 },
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
  return (
    <LineChart
      data={data}
      series={series}
      title="평일 방문과 신청"
      unit="건"
      defaultActive={2}
      tooltip={ChartTooltip}
    />
  )
}
