"use client"

import { LineChart } from "@/components/ui/chart"

const data = [
  { label: "월", traffic: 41, signups: 18 },
  { label: "화", traffic: 58, signups: 26 },
  { label: "수", traffic: 54, signups: null },
  { label: "목", traffic: 76, signups: 48 },
  { label: "금", traffic: 91, signups: 52 },
]
const missing = data
  .filter((day) => day.signups === null)
  .map((day) => day.label + "요일")
const series = [
  {
    key: "traffic",
    label: "방문",
  },
  {
    key: "signups",
    label: "신청",
    legendNote: missing.length ? missing.join("·") + " 미집계" : undefined,
  },
]

export default function Example({
  dataset = "기본",
}: { dataset?: "기본" | "0과 누락" } = {}) {
  const points =
    dataset === "0과 누락"
      ? data.map((day) => (day.label === "목" ? { ...day, signups: 0 } : day))
      : data
  return (
    <LineChart
      data={points}
      series={series}
      unit="건"
      title="일자별 참여 추이"
    />
  )
}
