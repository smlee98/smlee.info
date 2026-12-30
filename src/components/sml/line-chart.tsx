"use client"

import { useState } from "react"

import { AreaChart, ComposedChart, LineChart } from "@/components/ui/chart"
import { ChartValues, chartValueSpace } from "@/components/sml/chart-values"
import { Segment, SegmentItem } from "@/components/sml/segment"

const data = [
  { label: "월", traffic: 41, signups: 18 },
  { label: "화", traffic: 58, signups: 26 },
  { label: "수", traffic: 54, signups: 30 },
  { label: "목", traffic: 76, signups: 48 },
  { label: "금", traffic: 91, signups: 52 },
]
const modes = { line: LineChart, area: AreaChart, mixed: ComposedChart }
const titles = {
  line: "일자별 참여 추이",
  area: "평일 유입 추이",
  mixed: "문의 접수와 해결",
  tooltip: "평일 방문과 신청",
}
export function Trend({
  initial = "line",
  stacked = false,
  dataset = "기본",
}: {
  initial?: "line" | "area" | "mixed" | "tooltip"
  stacked?: boolean
  dataset?: "기본" | "0과 누락" | "빈 데이터" | "불러오는 중" | "최근 3일"
} = {}) {
  const [style, setStyle] = useState(initial === "tooltip" ? "line" : initial)
  const [date, setDate] = useState(
    initial === "tooltip" ? 2 : (undefined as number | undefined)
  )
  const [preview, setPreview] = useState<number>()
  const area = initial === "area",
    mixed = initial === "mixed"
  const samples =
    initial === "line"
      ? data.map((day, i) => ({
          ...day,
          signups:
            i === 2
              ? null
              : i === 3 && dataset === "0과 누락"
                ? 0
                : day.signups,
        }))
      : data
  const points =
    dataset === "빈 데이터"
      ? []
      : dataset === "최근 3일"
        ? samples.slice(-3)
        : samples
  const series = [
    { key: "traffic", label: area ? "검색" : mixed ? "접수" : "방문" },
    {
      key: "signups",
      label: area ? "추천" : mixed ? "해결" : "신청",
      legendNote: initial === "line" ? "수요일 미집계" : undefined,
    },
  ]
  const index = preview ?? date ?? 0
  const current = points[index]
  const previous = points[index - 1]
  const delta =
    current && previous ? current.traffic - previous.traffic : undefined
  return (
    <div className="grid w-full max-w-[30rem] min-w-0 gap-4">
      {current && dataset !== "불러오는 중" && (
        <div className="grid gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-muted-foreground">
              {current.label}요일 · {series[0].label}
            </span>
            <span className="text-sm text-muted-foreground">
              {delta === undefined
                ? "첫 기록"
                : "전날보다 " +
                  Math.abs(delta) +
                  "건 " +
                  (delta >= 0 ? "증가" : "감소")}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3 tabular-nums">
            <strong className="text-4xl font-semibold tracking-tight">
              {current.traffic}
              <span className="ms-1 text-base">건</span>
            </strong>
            <span className="text-base">
              {series[1].label}{" "}
              <strong>
                {current.signups === null ? "미집계" : current.signups + "건"}
              </strong>
            </span>
          </div>
        </div>
      )}
      <Segment
        className="w-full max-w-80"
        type="single"
        aria-label="표현 방식"
        value={style}
        onValueChange={(next) => {
          if (next === "line" || next === "area" || next === "mixed")
            setStyle(next)
        }}
      >
        <SegmentItem value="line">선</SegmentItem>
        <SegmentItem value="area">면</SegmentItem>
        <SegmentItem value="mixed">혼합</SegmentItem>
      </Segment>
      {Object.entries(modes).map(([key, Plot]) => (
        <div
          key={key}
          hidden={key !== style}
          onPointerMove={(event) => {
            const target = event.target
            if (
              !(target instanceof SVGRectElement) ||
              target.getAttribute("fill") !== "transparent"
            )
              return
            const slots = event.currentTarget.querySelectorAll(
              "svg rect[fill=transparent]"
            )
            const next = Array.from(slots).indexOf(target)
            if (next >= 0) setPreview(next)
          }}
          onPointerLeave={() => setPreview(undefined)}
          onKeyDown={(event) => {
            if (!points.length) return
            const next = {
              ArrowRight: (index + 1) % points.length,
              ArrowLeft: (index + points.length - 1) % points.length,
              Home: 0,
              End: points.length - 1,
              Escape: undefined,
            }[event.key]
            if (next !== undefined || event.key === "Escape") setPreview(next)
          }}
          onBlur={() => setPreview(undefined)}
        >
          <Plot
            tooltip={ChartValues}
            className={chartValueSpace}
            data={points}
            series={
              key === "mixed"
                ? [
                    { ...series[0], kind: "bar" },
                    { ...series[1], kind: "line" },
                  ]
                : series
            }
            unit="건"
            title={titles[initial]}
            stacked={key === "area" && stacked}
            loading={dataset === "불러오는 중"}
            defaultActive={date}
            selectedPoint={preview ?? date}
            onPointSelect={(index) => {
              setDate(index)
              setPreview(undefined)
            }}
          />
        </div>
      ))}
      {points.length > 0 && dataset !== "불러오는 중" && (
        <div
          role="group"
          aria-label="요일별 기록"
          className="grid auto-cols-fr grid-flow-col gap-1"
        >
          {points.map((point, i) => (
            <button
              key={point.label}
              type="button"
              aria-pressed={date === i}
              className="grid min-h-11 place-items-center rounded-xl text-sm tabular-nums outline-ring focus-visible:outline-2 aria-pressed:bg-muted aria-pressed:font-semibold"
              onClick={() => {
                setDate(i)
                setPreview(undefined)
              }}
            >
              <span>{point.label}</span>
              <span className="text-[13px] text-muted-foreground">
                {point.traffic}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
