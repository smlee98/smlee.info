"use client"

import { ComposedChart } from "@/components/ui/chart"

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
    label: "접수",
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
  { key: "signups", label: "해결", color: "#0d9f89" },
]

export default function Example() {
  return <ComposedChart data={data} series={series} title="문의 접수와 해결" />
}
