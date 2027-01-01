"use client"

import { useState } from "react"
import { differenceInCalendarDays, format } from "date-fns"

import type { DateRange } from "../controls/calendar"
import { DatePicker } from "../controls/date-picker"
import styles from "./date-picker-examples.module.css"
import { Specimen } from "./specimen"

const initialDate = () => new Date(2027, 0, 15)
const base = "@/features/smlee-comparison"

function dateSource(date?: Date) {
  return date ? `parseISO("${format(date, "yyyy-MM-dd")}")` : "undefined"
}

function exampleCode(initial: string, props: string) {
  return `"use client"

import { useState } from "react"
${initial === "undefined" ? "" : 'import { parseISO } from "date-fns"\n'}import { DatePicker } from "${base}/controls/date-picker"
import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  const [value, setValue] = useState<Date | undefined>(${initial})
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
    <Specimen source={exampleCode(dateSource(value), 'label="방문일"')}>
      <DatePicker label="방문일" value={value} onChange={setValue} />
    </Specimen>
  )
}

function StayDates() {
  const [value, setValue] = useState<DateRange | undefined>({
    from: new Date(2027, 0, 15),
    to: new Date(2027, 0, 17),
  })
  const nights = value?.to && differenceInCalendarDays(value.to, value.from)
  const initial = value
    ? `{ from: ${dateSource(value.from)}, to: ${dateSource(value.to)} }`
    : "undefined"
  const source = `"use client"

import { useState } from "react"
import { differenceInCalendarDays, parseISO } from "date-fns"
import type { DateRange } from "${base}/controls/calendar"
import { DatePicker } from "${base}/controls/date-picker"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/date-picker-examples.module.css"

export function Example() {
  const [value, setValue] = useState<DateRange | undefined>(${initial})
  const nights = value?.to && differenceInCalendarDays(value.to, value.from)
  return (
    <PreviewSurface>
      <div className={styles.stay}>
        <DatePicker mode="range" label="숙박 기간" value={value} onChange={setValue} />
        {nights !== undefined && (
          <output>{nights === 0 ? "당일" : nights + "박 " + (nights + 1) + "일"}</output>
        )}
      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <div className={styles.stay}>
        <DatePicker
          mode="range"
          label="숙박 기간"
          value={value}
          onChange={setValue}
        />
        {nights !== undefined && (
          <output>
            {nights === 0 ? "당일" : nights + "박 " + (nights + 1) + "일"}
          </output>
        )}
      </div>
    </Specimen>
  )
}

function BookingDate() {
  const [value, setValue] = useState<Date | undefined>(new Date(2028, 1, 14))
  return (
    <Specimen
      source={exampleCode(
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
        <p>방문일에 20270120을 입력하고 Enter를 눌러 보세요.</p>
        <VisitDate />
      </section>
      <section>
        <h2 id="usage">기간 선택</h2>
        <p>
          1월 15일부터 18일까지 고른 뒤 ‘적용’을 누르면 숙박 일수가 바뀌어요.
          취소하면 이전 기간이 유지돼요.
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
