"use client"

import { useState } from "react"

import { BarChart, LineChart } from "../controls/chart"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import { Specimen } from "./specimen"

const days = ["월", "화", "수", "목", "금"]
const allDays = [...days, "토", "일"]
const weekly = [
  { label: "방문", values: [18, 24, 22, 26, 32, 34, 40] },
  { label: "신청", values: [8, 12, 16, 15, 17, 22, 26] },
]
const sources = [
  { label: "검색", values: [20, 32, 26, 42, 48] },
  { label: "추천", values: [10, 16, 22, 16, 25] },
]
const requests = [
  { label: "접수", values: [24, 38, 32, 29, 40] },
  { label: "해결", values: [16, 22, 24, 28, 36] },
]
const books = [
  { label: "종로", value: 32 },
  { label: "성수", value: 20 },
  { label: "연남", value: 44 },
  { label: "가산", value: 26 },
]
const inventory = [
  { label: "종로", value: 8 },
  { label: "성수", value: -3 },
  { label: "연남", value: 0 },
  { label: "가산", value: null },
]

function code(chart: "LineChart" | "BarChart", props: Record<string, unknown>) {
  const base = "@/features/smlee-comparison"
  const attrs = Object.entries(props)
    .map(([key, value]) => {
      const encoded = JSON.stringify(value)
      return (
        "        " +
        key +
        "=" +
        (typeof value === "string" ? encoded : "{" + encoded + "}")
      )
    })
    .join("\n")
  return `"use client"

import { ${chart} } from "${base}/controls/chart"
import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  return (
    <PreviewSurface>
      <${chart}
${attrs}
      />
    </PreviewSurface>
  )
}`
}

function Options({
  label,
  choices,
  onChange,
  value,
}: {
  label: string
  choices: string[]
  onChange: (value: string) => void
  value: string
}) {
  return (
    <ToggleGroup
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next)
      }}
    >
      {choices.map((choice) => (
        <ToggleGroupItem key={choice} value={choice}>
          {choice}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export function LineChartPreview() {
  return (
    <LineChart
      label="일별 방문"
      labels={allDays}
      series={[weekly[0]]}
      size="compact"
    />
  )
}

function Traffic() {
  const [mode, setMode] = useState("개별")
  const props = {
    label: "유입 경로",
    labels: days,
    series: sources,
    mode: mode === "개별" ? "area" : "stack",
  } as const
  return (
    <Specimen
      source={code("LineChart", props)}
      tools={
        <Options
          label="영역 표시 방식"
          choices={["개별", "누적"]}
          value={mode}
          onChange={setMode}
        />
      }
    >
      <LineChart {...props} />
    </Specimen>
  )
}

function Daily() {
  const [choice, setChoice] = useState("0건")
  const props = {
    label: "일별 방문과 신청",
    labels: allDays,
    series: [
      {
        label: "방문",
        values: [18, 24, choice === "0건" ? 0 : null, 0, 32, 34, 40],
      },
      weekly[1],
    ],
  }
  return (
    <Specimen
      source={code("LineChart", props)}
      tools={
        <Options
          label="수요일 방문 기록"
          choices={["0건", "기록 없음"]}
          value={choice}
          onChange={setChoice}
        />
      }
    >
      <LineChart {...props} />
    </Specimen>
  )
}

export function LineChartExamples() {
  const mixed = {
    label: "문의 접수와 해결",
    labels: days,
    series: requests,
    mode: "mixed",
  } as const
  return (
    <>
      <section>
        <h2 id="example">일별 추이</h2>
        <p>
          수요일 방문 기록을 ‘0건’에서 ‘기록 없음’으로 바꿔 보세요. 수요일에는
          선이 끊기고, 0건인 목요일에는 점이 남아요.
        </p>
        <Daily />
      </section>
      <section>
        <h2 id="usage">영역과 누적</h2>
        <p>누적을 선택하면 위쪽 선이 검색과 추천을 합한 건수를 나타내요.</p>
        <Traffic />
      </section>
      <section>
        <h2 id="navigation">막대와 선</h2>
        <p>
          문의가 들어온 건수는 막대로, 해결한 건수는 선으로 표시해요. 요일을
          눌러 두 값을 비교해 보세요.
        </p>
        <Specimen source={code("LineChart", mixed)}>
          <LineChart {...mixed} />
        </Specimen>
      </section>
    </>
  )
}

export function BarChartPreview() {
  return (
    <BarChart
      label="지점별 대출"
      unit="권"
      items={books}
      highlight="연남"
      size="compact"
    />
  )
}

function Books({ sort = false }: { sort?: boolean }) {
  const [choice, setChoice] = useState(sort ? "기본 순서" : "세로")
  const items =
    choice === "높은 순" ? [...books].sort((a, b) => b.value - a.value) : books
  const props = {
    label: "지점별 대출",
    unit: "권",
    items,
    highlight: "연남",
    orientation: choice === "가로" ? "horizontal" : "vertical",
  } as const
  const options = sort ? ["기본 순서", "높은 순"] : ["세로", "가로"]
  return (
    <Specimen
      source={code("BarChart", props)}
      tools={
        <Options
          label={sort ? "정렬 기준" : "막대 방향"}
          choices={options}
          value={choice}
          onChange={setChoice}
        />
      }
    >
      <BarChart {...props} />
    </Specimen>
  )
}

export function BarChartExamples() {
  const changes = { label: "재고 변화", unit: "권", items: inventory }
  return (
    <>
      <section>
        <h2 id="example">가로와 세로</h2>
        <p>지점별 도서 대출 권수를 비교해요.</p>
        <Books />
      </section>
      <section>
        <h2 id="usage">재고 변화</h2>
        <p>변화가 없으면 0, 기록이 없으면 가로선으로 표시해요.</p>
        <Specimen source={code("BarChart", changes)}>
          <BarChart {...changes} />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">항목 정렬</h2>
        <Books sort />
      </section>
    </>
  )
}
