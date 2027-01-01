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
const visits = [
  { label: "방문", values: [18, 24, null, 0, 30] },
  { label: "신청", values: [8, 12, 16, 0, 20] },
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
  const [choice, setChoice] = useState("전체 기록")
  const complete = choice === "전체 기록"
  const props = {
    label: "일별 방문과 신청",
    labels: complete ? allDays : days,
    series: complete ? weekly : visits,
  }
  return (
    <Specimen
      source={code("LineChart", props)}
      tools={
        <Options
          label="기록 범위"
          choices={["전체 기록", "누락 포함"]}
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
          누락 포함을 선택해 보세요. 방문 기록이 없는 수요일에는 선이 끊기고,
          0건인 목요일에는 점이 찍혀요.
        </p>
        <Daily />
      </section>
      <section>
        <h2 id="usage">영역과 누적</h2>
        <p>
          검색과 추천에서 유입된 건수를 비교해 보세요. 누적을 선택하면 두 경로의
          합계가 위쪽 선에 표시돼요.
        </p>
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
        <p>
          지점별 도서 대출 권수를 비교해 보세요. 막대 방향을 바꿔도 각 지점의
          대출 권수는 같아요.
        </p>
        <Books />
      </section>
      <section>
        <h2 id="usage">재고 변화</h2>
        <p>
          성수는 3권 줄었고 연남은 그대로예요. 재고 기록이 없는 가산은 숫자 대신
          가로선으로 표시해요.
        </p>
        <Specimen source={code("BarChart", changes)}>
          <BarChart {...changes} />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">항목 정렬</h2>
        <p>높은 순을 선택하면 대출이 가장 많았던 연남 지점이 맨 앞에 보여요.</p>
        <Books sort />
      </section>
    </>
  )
}
