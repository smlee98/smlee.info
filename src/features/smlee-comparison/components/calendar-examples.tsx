"use client"

import { useState } from "react"
import { format } from "date-fns"

import { Calendar, type DateRange } from "../controls/calendar"
import { Specimen } from "./specimen"

const initialDay = () => new Date(2027, 0, 6)
const closed = (day: Date) => day.getDay() === 1

function source(state: string, props: string) {
  return `"use client"

import { useState } from "react"
import { parseISO } from "date-fns"
import { Calendar${props.includes("range") ? ", type DateRange" : ""} } from "@/features/smlee-comparison/controls/calendar"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"

export function Example() {
  ${state}
  return (
    <PreviewSurface>
      <Calendar ${props} selected={selected} onSelect={setSelected} />
    </PreviewSurface>
  )
}`
}

function daySource(date: Date) {
  return `parseISO("${format(date, "yyyy-MM-dd")}")`
}

export function CalendarPreview() {
  return <Calendar selected={initialDay()} onSelect={() => {}} />
}

function SingleExample({ blocked = false }: { blocked?: boolean }) {
  const [selected, setSelected] = useState(initialDay)
  const label = blocked ? "전시 관람일" : "방문 날짜"
  const code = source(
    `const [selected, setSelected] = useState(${daySource(selected)})`,
    `label="${label}"${blocked ? " disabled={(day) => day.getDay() === 1}" : ""}`
  )
  return (
    <Specimen source={code}>
      <Calendar
        label={label}
        selected={selected}
        onSelect={setSelected}
        disabled={blocked ? closed : undefined}
      />
    </Specimen>
  )
}

function RangeExample() {
  const [selected, setSelected] = useState<DateRange>({
    from: new Date(2027, 0, 7),
    to: new Date(2027, 0, 11),
  })
  const code = source(
    `const [selected, setSelected] = useState<DateRange>({ from: ${daySource(selected.from)}${selected.to ? ", to: " + daySource(selected.to) : ""} })`,
    'mode="range" label="여행 기간"'
  )
  return (
    <Specimen source={code}>
      <Calendar
        mode="range"
        label="여행 기간"
        selected={selected}
        onSelect={setSelected}
      />
    </Specimen>
  )
}

export function CalendarExamples() {
  return (
    <>
      <section>
        <h2 id="example">날짜 선택</h2>
        <p>
          방문할 날짜를 골라 보세요. 달력 위의 연도와 월을 누르면 다른 달로 바로
          이동할 수 있어요.
        </p>
        <SingleExample />
      </section>
      <section>
        <h2 id="usage">기간 선택</h2>
        <p>
          여행을 시작할 날과 돌아올 날을 차례로 골라요. 다른 날짜를 누르면 새
          기간을 선택할 수 있어요.
        </p>
        <RangeExample />
      </section>
      <section>
        <h2 id="navigation">선택할 수 없는 날짜</h2>
        <p>
          전시장은 매주 월요일에 쉬어요. 날짜에 줄이 그어진 날은 선택할 수
          없어요.
        </p>
        <SingleExample blocked />
      </section>
    </>
  )
}
