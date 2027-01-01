"use client"

import { useState } from "react"

import { TimeField } from "../controls/time-field"
import { Specimen } from "./specimen"

export function TimeFieldPreview() {
  const [time, setTime] = useState("09:30")
  return (
    <TimeField
      label="알림 시간"
      hourCycle={12}
      value={time}
      onChange={setTime}
    />
  )
}

function TimeExample({
  label,
  initial,
  hourCycle = 24,
  min,
  max,
  minuteStep,
}: {
  label: string
  initial: string
  hourCycle?: 12 | 24
  min?: string
  max?: string
  minuteStep?: number
}) {
  const [time, setTime] = useState(initial)
  const options = [
    'label="' + label + '"',
    "hourCycle={" + hourCycle + "}",
    min && 'min="' + min + '"',
    max && 'max="' + max + '"',
    minuteStep && "minuteStep={" + minuteStep + "}",
  ].filter(Boolean)
  const source = `"use client"

import { useState } from "react"
import { TimeField } from "@/features/smlee-comparison/controls/time-field"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"

export function Example() {
  const [time, setTime] = useState("${time}")
  return (
    <PreviewSurface>
      <TimeField ${options.join(" ")} value={time} onChange={setTime} />
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <TimeField
        label={label}
        value={time}
        onChange={setTime}
        hourCycle={hourCycle}
        min={min}
        max={max}
        minuteStep={minuteStep}
      />
    </Specimen>
  )
}

export function TimeFieldExamples() {
  return (
    <>
      <section>
        <h2 id="example">오전과 오후</h2>
        <p>
          알림 시간을 바꿔 보세요. 오전 12시는 자정이고 오후 12시는 정오예요.
        </p>
        <TimeExample label="알림 시간" initial="09:30" hourCycle={12} />
      </section>
      <section>
        <h2 id="usage">24시간 표기</h2>
        <p>
          출발 시각을 14시 5분에서 14시 20분으로 바꿔 보세요. 분을 누르고 20을
          입력해요.
        </p>
        <TimeExample label="출발 시각" initial="14:05" />
      </section>
      <section>
        <h2 id="navigation">시간 범위와 간격</h2>
        <p>
          상담은 오전 9시부터 오후 6시까지 15분 단위로 예약할 수 있어요. 분을
          선택하고 위쪽 방향키로 다음 시간을 확인해 보세요.
        </p>
        <TimeExample
          label="상담 예약 시간"
          initial="10:15"
          min="09:00"
          max="18:00"
          minuteStep={15}
        />
      </section>
    </>
  )
}
