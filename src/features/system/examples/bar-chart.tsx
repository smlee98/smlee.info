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
  },
  { key: "removed", label: "삭제" },
]

export default function Example({
  stacked = false,
  dataset = "기본",
}: {
  stacked?: boolean
  dataset?: "기본" | "빈 데이터" | "불러오는 중" | "0과 누락"
} = {}) {
  const byTask = [
    { label: "프로젝트 문서 편집", added: 41, removed: -18 },
    { label: "팀원 초대와 권한", added: 58, removed: -12 },
    { label: "작업 일정 등록", added: 54, removed: 0 },
    { label: "게시물 수정 요청", added: 76, removed: null },
  ]
  return (
    <BarChart
      stacked={stacked}
      loading={dataset === "불러오는 중"}
      data={
        dataset === "빈 데이터" ? [] : dataset === "0과 누락" ? byTask : data
      }
      series={series}
      unit="건"
      title="작업 증감"
    />
  )
}
