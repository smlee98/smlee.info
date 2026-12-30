"use client"

import { useState } from "react"

import { BarChart } from "@/components/ui/chart"
import { Button } from "@/components/sml/button"
import { ChartValues, chartValueSpace } from "@/components/sml/chart-values"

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
  const [selected, setSelected] = useState("월")
  const [ordered, setOrdered] = useState(false)
  const [reference, setReference] = useState("화")
  const source =
    dataset === "빈 데이터" ? [] : dataset === "0과 누락" ? byTask : data
  const points = ordered
    ? [...source].sort((a, b) => b.added - a.added)
    : source
  const index = points.findIndex((row) => row.label === selected)
  const item = points[index] ?? points[0]
  const other =
    source.find(
      (row) => row.label === reference && row.label !== item?.label
    ) ?? source.find((row) => row.label !== item?.label)
  return (
    <div className="grid w-full max-w-[30rem] min-w-0 gap-3">
      <div className="grid gap-2">
        {item && other && dataset !== "불러오는 중" && (
          <div className="grid gap-1">
            <span className="text-sm text-muted-foreground">
              {item.label} · 추가한 작업
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <strong className="text-4xl font-semibold tabular-nums">
                {item.added}
                <span className="ms-1 text-base">건</span>
              </strong>
              <span className="text-sm">
                {other.label}보다 {Math.abs(item.added - other.added)}건{" "}
                {item.added > other.added ? "많아요" : "적어요"}
              </span>
            </div>
            <div className="grid gap-1">
              {[item, other].map((row, index) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[minmax(0,4rem)_1fr_2.5rem] items-center gap-2 text-sm tabular-nums"
                >
                  <span className="truncate">{row.label}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-muted">
                    <span
                      className={
                        index
                          ? "block h-full rounded-full bg-foreground/30"
                          : "block h-full rounded-full bg-primary"
                      }
                      style={{
                        width:
                          (row.added /
                            Math.max(...source.map((row) => row.added))) *
                            100 +
                          "%",
                      }}
                    />
                  </span>
                  <span className="text-end">{row.added}건</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {other && (
            <label className="text-sm">
              비교 기준{" "}
              <select
                className="min-h-11 rounded-xl bg-muted px-2"
                value={other.label}
                onChange={(event) => setReference(event.target.value)}
              >
                {source
                  .filter((row) => row !== item)
                  .map((row) => (
                    <option key={row.label} value={row.label}>
                      {row.label}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <Button
            variant="ghost"
            aria-pressed={ordered}
            onClick={() => setOrdered(!ordered)}
          >
            {ordered ? "기본순" : "추가순"}
          </Button>
        </div>
      </div>
      <BarChart
        tooltip={ChartValues}
        className={chartValueSpace}
        stacked={stacked}
        loading={dataset === "불러오는 중"}
        data={points}
        series={series}
        unit="건"
        title="작업 증감"
        selectedPoint={Math.max(0, index)}
        onPointSelect={(i) => setSelected(points[i].label)}
      />
    </div>
  )
}
