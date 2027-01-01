"use client"

import { useState } from "react"

import { PieChart } from "../controls/pie-chart"
import { RadarChart } from "../controls/radar-chart"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"
const plans = [
  { label: "개인", value: 114 },
  { label: "팀", value: 66 },
  { label: "기업", value: 20 },
]
const channels = [
  { label: "검색", value: 116 },
  { label: "추천", value: 42 },
  { label: "대화", value: 26 },
  { label: "기타", value: 16 },
]
const goals = [
  { label: "신규 가입", value: 84, target: 100 },
  { label: "첫 결제", value: 46, target: 50 },
  { label: "재구매", value: 29, target: 50 },
]
const axes = ["속도", "안정성", "디자인", "가격", "기능"]
const after = { label: "개편 후", scores: [4, 4, 5, 3, 4] }
const before = { label: "개편 전", scores: [3, 3, 2, 4, 4] }

function source(
  component: "PieChart" | "RadarChart",
  props: Record<string, unknown>
) {
  const file = component === "PieChart" ? "pie-chart" : "radar-chart"
  const attributes = Object.entries(props).map(([name, value]) =>
    typeof value === "string"
      ? name + '="' + value + '"'
      : name + "={" + JSON.stringify(value, null, 2) + "}"
  )
  return `"use client"

import { ${component} } from "${base}/controls/${file}"
import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  return (
    <PreviewSurface>
      <${component} ${attributes.join("\n        ")} />
    </PreviewSurface>
  )
}`
}

export function PieChartPreview() {
  return <PieChart label="요금제별 가입자" items={plans} unit="명" compact />
}

export function PieChartExamples() {
  const signup = { label: "요금제별 가입자", items: plans, unit: "명" }
  const visits = { label: "유입 경로", items: channels }
  const conversion = {
    label: "분기별 목표",
    items: goals,
    mode: "goals" as const,
  }
  return (
    <>
      <section>
        <h2 id="example">구성 비율</h2>
        <p>
          가입자 200명 중 개인 요금제를 쓰는 사람은 114명이에요. 오른쪽에서
          요금제별 비율을 확인해요.
        </p>
        <Specimen source={source("PieChart", signup)}>
          <PieChart {...signup} />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">조각 선택</h2>
        <p>
          ‘대화’를 선택해 보세요. 전체 200건 중 26건이 대화를 통해 들어왔어요.
        </p>
        <Specimen source={source("PieChart", visits)}>
          <PieChart {...visits} />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">목표 달성률</h2>
        <p>
          재구매 실적은 목표 50건 중 29건이에요. 항목을 눌러 달성률과 실제
          건수를 함께 확인해요.
        </p>
        <Specimen source={source("PieChart", conversion)}>
          <PieChart {...conversion} />
        </Specimen>
      </section>
    </>
  )
}

export function RadarChartPreview() {
  return <RadarChart label="사용자 평가" axes={axes} series={[after]} compact />
}

function TargetComparison() {
  const [target, setTarget] = useState(4)
  const props = {
    label: "평가 기준과 실제 점수",
    axes,
    series: [after, { label: "목표", scores: axes.map(() => target) }],
  }
  return (
    <Specimen
      source={source("RadarChart", props)}
      tools={
        <ToggleGroup
          type="single"
          value={String(target)}
          aria-label="목표 점수"
          onValueChange={(v) => {
            if (v) setTarget(Number(v))
          }}
        >
          <ToggleGroupItem value="3">목표 3점</ToggleGroupItem>
          <ToggleGroupItem value="4">목표 4점</ToggleGroupItem>
          <ToggleGroupItem value="5">목표 5점</ToggleGroupItem>
        </ToggleGroup>
      }
    >
      <RadarChart {...props} />
    </Specimen>
  )
}

export function RadarChartExamples() {
  const ratings = { label: "사용자 평가", axes, series: [after] }
  const comparison = { label: "개편 전후 평가", axes, series: [after, before] }
  return (
    <>
      <section>
        <h2 id="example">항목별 점수</h2>
        <p>
          다섯 항목을 5점 만점으로 평가했어요. 꼭짓점이나 항목 이름을 눌러
          점수를 확인해요.
        </p>
        <Specimen source={source("RadarChart", ratings)}>
          <RadarChart {...ratings} />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">개편 전후 비교</h2>
        <p>
          디자인 점수는 2점에서 5점으로 올랐어요. 실선은 개편 후, 점선은 개편 전
          점수예요.
        </p>
        <Specimen source={source("RadarChart", comparison)}>
          <RadarChart {...comparison} />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">평가 기준</h2>
        <p>
          목표 점수를 바꿔 보세요. 점선 안쪽에 있는 항목은 목표에 미치지
          못했어요.
        </p>
        <TargetComparison />
      </section>
    </>
  )
}
