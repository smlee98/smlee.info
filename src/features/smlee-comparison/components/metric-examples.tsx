"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

import { Button } from "../controls/button"
import { KPI } from "../controls/kpi"
import { NumberValue } from "../controls/number-value"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import styles from "./metric-examples.module.css"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"

function code(imports: string, state: string, content: string) {
  return `"use client"

import { PreviewSurface } from "${base}/components/specimen"
${imports}

export function Example() {
  ${state}
  return (
    <PreviewSurface>
      ${content}
    </PreviewSurface>
  )
}`
}

export function NumberValuePreview() {
  return <NumberValue value={999} unit="원" />
}

function Amount() {
  const [value, setValue] = useState(999)
  const [digits, setDigits] = useState(0)
  const source = code(
    `import { NumberValue } from "${base}/controls/number-value"`,
    `const value = ${value}`,
    `<NumberValue value={value} unit="원" digits={${digits}} motion="roll" />`
  )
  return (
    <Specimen
      source={source}
      tools={
        <div className={styles.tools}>
          <Button
            size="icon-sm"
            aria-label="1원 빼기"
            onClick={() => setValue((v) => v - 1)}
          >
            <Minus aria-hidden />
          </Button>
          <Button
            size="icon-sm"
            aria-label="1원 더하기"
            onClick={() => setValue((v) => v + 1)}
          >
            <Plus aria-hidden />
          </Button>
          <Button
            variant="weak"
            color="dark"
            size="sm"
            aria-pressed={digits === 2}
            onClick={() => setDigits(digits === 2 ? 0 : 2)}
          >
            {digits === 2 ? "정수로 보기" : "소수 둘째 자리"}
          </Button>
        </div>
      }
    >
      <NumberValue value={value} unit="원" digits={digits} motion="roll" />
    </Specimen>
  )
}

function Transition({ motion }: { motion: "count" | "slot" }) {
  const [value, setValue] = useState(1000)
  const count = motion === "count"
  const target = value === 1000 ? 9999 : 1000
  const source = code(
    `import { NumberValue } from "${base}/controls/number-value"`,
    `const value = ${value}`,
    `<NumberValue value={value} ${count ? 'unit="명"' : 'currency="USD"'} motion="${motion}" />`
  )
  return (
    <Specimen
      source={source}
      tools={
        <Button variant="weak" size="sm" onClick={() => setValue(target)}>
          {target === 9999 ? "9,999로 바꾸기" : "1,000으로 돌아가기"}
        </Button>
      }
    >
      <NumberValue
        value={value}
        motion={motion}
        unit={count ? "명" : undefined}
        currency={count ? undefined : "USD"}
      />
    </Specimen>
  )
}

export function NumberValueExamples() {
  return (
    <>
      <section>
        <h2 id="example">자릿수와 단위</h2>
        <p>999원에 1원을 더한 뒤 소수 둘째 자리 표시를 켜 보세요.</p>
        <Amount />
      </section>
      <section>
        <h2 id="usage">숫자 세기</h2>
        <p>숫자가 빠르게 오르다 목표값에 가까워지면 느려져요.</p>
        <Transition motion="count" />
      </section>
      <section>
        <h2 id="navigation">자리별 전환</h2>
        <p>바뀌는 자리만 왼쪽부터 차례로 멈춰요.</p>
        <Transition motion="slot" />
      </section>
    </>
  )
}

const visits = [
  { value: 1240, previous: 1080, period: "지난주" },
  { value: 4850, previous: 5060, period: "지난달" },
]

export function KPIPreview() {
  return <KPI label="방문자 수" unit="명" better="up" {...visits[0]} />
}

function Comparison({ waiting = false }: { waiting?: boolean }) {
  const [option, setOption] = useState(0)
  const choices = waiting ? ["4분 → 6분", "6분 → 4분"] : ["주간", "월간"]
  const data = waiting
    ? { value: option ? 4 : 6, previous: option ? 6 : 4, period: "지난주" }
    : visits[option]
  const label = waiting ? "평균 대기 시간" : "방문자 수"
  const unit = waiting ? "분" : "명"
  const better = waiting ? "down" : "up"
  const source = code(
    `import { KPI } from "${base}/controls/kpi"`,
    `const value = ${data.value}`,
    `<KPI label="${label}" unit="${unit}" better="${better}" value={value} previous={${data.previous}} period="${data.period}" />`
  )
  return (
    <Specimen
      source={source}
      tools={
        <ToggleGroup
          type="single"
          value={String(option)}
          aria-label={waiting ? "대기 시간 변화" : "조회 기간"}
          onValueChange={(next) => {
            if (next) setOption(Number(next))
          }}
        >
          {choices.map((choice, index) => (
            <ToggleGroupItem key={choice} value={String(index)}>
              {choice}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
    >
      <KPI label={label} unit={unit} better={better} {...data} />
    </Specimen>
  )
}

function Metrics() {
  const [updated, setUpdated] = useState(false)
  const source = code(
    `import { KPI } from "${base}/controls/kpi"
import styles from "${base}/components/metric-examples.module.css"`,
    `const updated = ${updated}`,
    `<div className={styles.metrics}>
        <KPI label="미처리 문의" value={updated ? 18 : 12} previous={0} period="어제" unit="건" better="down" />
        <KPI label="해결한 문의" value={updated ? 15 : 12} previous={12} period="어제" unit="건" better="up" />
        <KPI label="평균 답변 시간" value={updated ? 6 : 8} previous={10} period="어제" unit="분" better="down" />
      </div>`
  )
  return (
    <Specimen
      source={source}
      tools={
        <Button variant="weak" size="sm" onClick={() => setUpdated(!updated)}>
          {updated ? "오전 현황" : "오후 현황"}
        </Button>
      }
    >
      <div className={styles.metrics}>
        <KPI
          label="미처리 문의"
          value={updated ? 18 : 12}
          previous={0}
          period="어제"
          unit="건"
          better="down"
        />
        <KPI
          label="해결한 문의"
          value={updated ? 15 : 12}
          previous={12}
          period="어제"
          unit="건"
          better="up"
        />
        <KPI
          label="평균 답변 시간"
          value={updated ? 6 : 8}
          previous={10}
          period="어제"
          unit="분"
          better="down"
        />
      </div>
    </Specimen>
  )
}

const visitors = [1080, 1040, 950, 1030, 1160, 1130, 1090, 1200, 1180, 1240]
const daily = visitors.map((value, i) => ({
  label: "6월 " + (i + 1) + "일",
  value,
}))

function DailyVisitors() {
  const source = code(
    `import { KPI } from "${base}/controls/kpi"`,
    `const visits = [${visitors.join(", ")}]
  const daily = visits.map((value, i) => ({ label: "6월 " + (i + 1) + "일", value }))`,
    `<KPI label="방문자 수" unit="명" better="up" period="첫날"
        value={visits[visits.length - 1]} previous={visits[0]} trend={daily} />`
  )
  return (
    <Specimen source={source}>
      <KPI
        label="방문자 수"
        unit="명"
        better="up"
        period="첫날"
        value={visitors[visitors.length - 1]}
        previous={visitors[0]}
        trend={daily}
      />
    </Specimen>
  )
}

export function KPIExamples() {
  return (
    <>
      <section>
        <h2 id="example">기간 비교</h2>
        <Comparison />
      </section>
      <section>
        <h2 id="usage">증감 기준</h2>
        <p>대기 시간은 짧아질수록 좋은 지표라서 감소를 개선으로 표시해요.</p>
        <Comparison waiting />
      </section>
      <section>
        <h2 id="navigation">지표 묶음</h2>
        <p>이전 값이 0이면 증감률 대신 늘어난 건수를 보여줘요.</p>
        <Metrics />
      </section>
      <section>
        <h2 id="sparkline">작은 추이선</h2>
        <p>
          선을 가리키거나 누르면 그날의 방문자 수와 첫날 대비 증감량을 볼 수
          있어요.
        </p>
        <DailyVisitors />
      </section>
    </>
  )
}
