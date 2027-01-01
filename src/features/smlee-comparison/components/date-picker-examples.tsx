"use client"

import { useState } from "react"
import { format } from "date-fns"

import type { DateRange } from "../controls/calendar"
import { DatePicker } from "../controls/date-picker"
import { Specimen } from "./specimen"

const initialDate = () => new Date(2027, 0, 15)
const base = "@/features/smlee-comparison"

function dateSource(date?: Date) {
  return date ? `parseISO("${format(date, "yyyy-MM-dd")}")` : "undefined"
}

function exampleCode(
  type: "Date" | "DateRange",
  initial: string,
  props: string
) {
  return `"use client"

import { useState } from "react"
${initial === "undefined" ? "" : 'import { parseISO } from "date-fns"\n'}import { DatePicker } from "${base}/controls/date-picker"
${type === "DateRange" ? 'import type { DateRange } from "' + base + '/controls/calendar"\n' : ""}import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  const [value, setValue] = useState<${type} | undefined>(${initial})
  return (
    <PreviewSurface>
      <DatePicker ${props} value={value} onChange={setValue} />
    </PreviewSurface>
  )
}`
}

export function DatePickerPreview() {
  const [value, setValue] = useState<Date | undefined>(initialDate)
  return <DatePicker label="방문일" value={value} onChange={setValue} />
}

function VisitDate() {
  const [value, setValue] = useState<Date | undefined>(initialDate)
  return (
    <Specimen source={exampleCode("Date", dateSource(value), 'label="방문일"')}>
      <DatePicker label="방문일" value={value} onChange={setValue} />
    </Specimen>
  )
}

function StayDates() {
  const [value, setValue] = useState<DateRange | undefined>({
    from: new Date(2027, 0, 15),
    to: new Date(2027, 0, 17),
  })
  return (
    <Specimen
      source={exampleCode(
        "DateRange",
        value
          ? `{ from: ${dateSource(value.from)}, to: ${dateSource(value.to)} }`
          : "undefined",
        'mode="range" label="숙박 기간"'
      )}
    >
      <DatePicker
        mode="range"
        label="숙박 기간"
        value={value}
        onChange={setValue}
      />
    </Specimen>
  )
}

function BookingDate() {
  const [value, setValue] = useState<Date | undefined>(new Date(2028, 1, 14))
  return (
    <Specimen
      source={exampleCode(
        "Date",
        dateSource(value),
        'label="예약일" min={new Date(2028, 1, 1)} max={new Date(2028, 1, 29)}'
      )}
    >
      <DatePicker
        label="예약일"
        min={new Date(2028, 1, 1)}
        max={new Date(2028, 1, 29)}
        value={value}
        onChange={setValue}
      />
    </Specimen>
  )
}

export function DatePickerExamples() {
  return (
    <>
      <section>
        <h2 id="example">날짜 입력</h2>
        <p>
          방문일에 20270120을 입력하고 Enter를 눌러 보세요. 달력에서도 날짜를
          고를 수 있어요.
        </p>
        <VisitDate />
      </section>
      <section>
        <h2 id="usage">기간 선택</h2>
        <p>
          달력에서 숙박 시작일과 종료일을 고르고 적용을 눌러요. 취소를 누르면
          기존 날짜가 유지돼요.
        </p>
        <StayDates />
      </section>
      <section>
        <h2 id="navigation">입력 범위와 오류</h2>
        <p>
          2028년 2월에만 예약할 수 있어요. 2월 30일을 입력해 보고 29일로 수정해
          보세요.
        </p>
        <BookingDate />
      </section>
    </>
  )
}
