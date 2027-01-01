"use client"

import { useState } from "react"

import { Button } from "../controls/button"
import { Meter } from "../controls/meter"
import { ProgressBar } from "../controls/progress-bar"
import styles from "./gauge-examples.module.css"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"
const imports = `"use client"

import { useState } from "react"
import { Button } from "${base}/controls/button"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/gauge-examples.module.css"`

function ProgressExample({ mode }: { mode: "step" | "unknown" | "finish" }) {
  const [value, setValue] = useState<number | null>(
    mode === "unknown" ? null : mode === "finish" ? 80 : 50
  )
  const unknown = mode === "unknown"
  const label = unknown
    ? "파일 확인"
    : mode === "finish"
      ? "사진 내보내기"
      : "파일 전송"
  const complete = value === 100
  const action = complete ? "다시 시작" : unknown ? "확인 완료" : "다음 파일"
  const next = complete
    ? unknown
      ? null
      : 0
    : unknown
      ? 100
      : Math.min(100, (value ?? 0) + (mode === "finish" ? 20 : 10))
  const progress = (
    <div className={styles.progress}>
      <ProgressBar
        label={label}
        value={value}
        aria-valuetext={value === null ? "확인 중" : undefined}
      />
      <Button
        type="button"
        variant="weak"
        size="sm"
        direction="1"
        onClick={() => setValue(next)}
      >
        {action}
      </Button>
    </div>
  )
  const source = `${imports}
import { ProgressBar } from "${base}/controls/progress-bar"

export function Transfer() {
  const [value, setValue] = useState<number | null>(${value})
  const complete = value === 100
  const next = complete ? ${unknown ? "null" : "0"} : ${unknown ? "100" : "Math.min(100, (value ?? 0) + " + (mode === "finish" ? 20 : 10) + ")"}
  return (
    <PreviewSurface>
      <div className={styles.progress}>
        <ProgressBar label="${label}" value={value}
          aria-valuetext={value === null ? "확인 중" : undefined} />
        <Button type="button" variant="weak" size="sm" direction="1" onClick={() => setValue(next)}>
          {complete ? "다시 시작" : "${unknown ? "확인 완료" : "다음 파일"}"}
        </Button>
      </div>
    </PreviewSurface>
  )
}`
  return <Specimen source={source}>{progress}</Specimen>
}

export function ProgressBarPreview() {
  return (
    <div className={styles.progress}>
      <ProgressBar label="파일 전송" value={50} />
    </div>
  )
}

export function ProgressBarExamples() {
  return (
    <>
      <section>
        <h2 id="example">진행률 표시</h2>
        <p>파일 10개를 하나씩 전송해요.</p>
        <ProgressExample mode="step" />
      </section>
      <section>
        <h2 id="usage">끝을 알 수 없는 작업</h2>
        <p>전체 파일 수를 모르면 백분율 대신 움직이는 막대를 써요.</p>
        <ProgressExample mode="unknown" />
      </section>
      <section>
        <h2 id="navigation">완료와 다시 시작</h2>
        <ProgressExample mode="finish" />
      </section>
    </>
  )
}

const meters = {
  space: { title: "저장 공간", unit: "GB", max: 100, initial: 40, step: 10 },
  limit: { title: "이번 달 데이터", unit: "GB", max: 20, initial: 14, step: 2 },
  budget: { title: "여행 예산", unit: "만 원", max: 50, initial: 55, step: 5 },
}

function MeterExample({ mode }: { mode: keyof typeof meters }) {
  const { title, unit, max, initial, step } = meters[mode]
  const [value, setValue] = useState(initial)
  const over = value > max
  const budget = mode === "budget"
  const reset = value >= max + step
  const hint = over ? "초과" : value >= max * 0.8 ? "남음 · 한도 임박" : "남음"
  const meter = (
    <div className={styles.meter}>
      <div className={styles.row}>
        <span>{title}</span>
        <strong>
          {value} / {max}
          {unit}
        </strong>
      </div>
      <Meter aria-label={title} value={value} max={max} unit={unit} />
      {mode === "limit" && (
        <span className={styles.limit}>주의 기준 16GB (80%)</span>
      )}
      <div className={styles.row}>
        <span role="status">
          {value === max
            ? "한도 도달"
            : Math.abs(max - value) + unit + " " + hint}
        </span>
        <Button
          type="button"
          variant="weak"
          size="sm"
          direction="1"
          onClick={() =>
            setValue(
              budget ? (over ? max : initial) : reset ? initial : value + step
            )
          }
        >
          {budget
            ? over
              ? "5만 원 줄이기"
              : "다시 초과하기"
            : reset
              ? "초기화"
              : "+" + step + unit}
        </Button>
      </div>
    </div>
  )
  const source = `${imports}
import { Meter } from "${base}/controls/meter"

export function Usage() {
  const [value, setValue] = useState(${value})
  const max = ${max}
  const step = ${step}
  const reset = value >= max + step
  const budget = ${budget}
  const hint = value > max ? "초과" : value >= max * 0.8 ? "남음 · 한도 임박" : "남음"
  return (
    <PreviewSurface>
      <div className={styles.meter}>
        <div className={styles.row}>
          <span>${title}</span>
          <strong>{value} / {max}${unit}</strong>
        </div>
        <Meter aria-label="${title}" value={value} max={max} unit="${unit}" />
        ${mode === "limit" ? "<span className={styles.limit}>주의 기준 16GB (80%)</span>" : ""}
        <div className={styles.row}>
          <span role="status">{value === max ? "한도 도달" : Math.abs(max - value) + "${unit} " + hint}</span>
          <Button type="button" variant="weak" size="sm" direction="1" onClick={() => setValue(budget ? (value > max ? max : ${initial}) : reset ? ${initial} : value + step)}>
            {budget ? (value > max ? "5만 원 줄이기" : "다시 초과하기") : reset ? "초기화" : "+" + step + "${unit}"}
          </Button>
        </div>
      </div>
    </PreviewSurface>
  )
}`
  return <Specimen source={source}>{meter}</Specimen>
}

export function MeterPreview() {
  return (
    <div className={styles.meter}>
      <div className={styles.row}>
        <span>저장 공간</span>
        <strong>85 / 100GB</strong>
      </div>
      <Meter aria-label="저장 공간" value={85} max={100} unit="GB" />
    </div>
  )
}

export function MeterExamples() {
  return (
    <>
      <section>
        <h2 id="example">사용량과 남은 용량</h2>
        <MeterExample mode="space" />
      </section>
      <section>
        <h2 id="usage">기준에 따른 구간</h2>
        <p>주의 구간은 색과 문구로 함께 알려요.</p>
        <MeterExample mode="limit" />
      </section>
      <section>
        <h2 id="navigation">한도를 넘었을 때</h2>
        <MeterExample mode="budget" />
      </section>
    </>
  )
}
