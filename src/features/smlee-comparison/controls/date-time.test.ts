import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { catalog, componentGroups } from "@/config/component-menu"

import { Calendar } from "./calendar"
import { DatePicker } from "./date-picker"
import { TimeField } from "./time-field"

describe("날짜와 시간", () => {
  it("세 컴포넌트를 같은 그룹에 모으고 검색어를 연결해요", () => {
    const group = componentGroups.find(({ title }) => title === "날짜와 시간")
    expect(group?.ids).toEqual(["calendar", "date-picker", "time-field"])
    expect(catalog.calendar.keywords).toContain("캘린더")
    expect(catalog["date-picker"].keywords).toContain("date-range-picker")
    expect(catalog["time-field"].keywords).toContain("24시간")
  })
})

describe("Calendar", () => {
  it("윤일을 선택하면 그 날짜만 Tab으로 접근할 수 있어요", () => {
    const html = renderToStaticMarkup(
      createElement(Calendar, {
        selected: new Date(2028, 1, 29),
        onSelect: () => {},
      })
    )
    const days = html.match(/<button[^>]*data-day="[^"]+"[^>]*>/g) ?? []
    const targets = days.filter((day) => day.includes('tabindex="0"'))
    expect(targets).toHaveLength(1)
    expect(targets[0]).toContain('aria-label="2028년 2월 29일 화요일"')
  })

  it("달을 넘는 기간의 시작일과 종료일 사이도 선택된 날짜로 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(Calendar, {
        mode: "range",
        selected: { from: new Date(2028, 1, 28), to: new Date(2028, 2, 1) },
        onSelect: () => {},
      })
    )
    const selected = html.matchAll(
      /<div[^>]*aria-selected="true"[^>]*><button[^>]*data-day="([^"]+)"/g
    )
    expect(Array.from(selected, (day) => day[1])).toEqual([
      "2028-02-28",
      "2028-02-29",
      "2028-03-01",
    ])
  })

  it("예약 가능 범위와 휴무일을 함께 반영해요", () => {
    const html = renderToStaticMarkup(
      createElement(Calendar, {
        defaultMonth: new Date(2027, 0, 1),
        min: new Date(2027, 0, 3),
        max: new Date(2027, 0, 5),
        disabled: (day: Date) => day.getDay() === 1,
        onSelect: () => {},
      })
    )
    const days = html.match(/<button[^>]*data-day="[^"]+"[^>]*>/g) ?? []
    const available = days.filter(
      (day) => !day.includes('aria-disabled="true"')
    )
    expect(available).toHaveLength(2)
    expect(available[0]).toContain('data-day="2027-01-03"')
    expect(available[1]).toContain('data-day="2027-01-05"')
  })
})

describe("Date Picker", () => {
  it("방문일을 현지 날짜로 표시하고 숫자 입력과 달력 열기를 지원해요", () => {
    const html = renderToStaticMarkup(
      createElement(DatePicker, {
        label: "방문일",
        value: new Date(2028, 1, 29, 23, 30),
        onChange: () => {},
      })
    )
    const input = html.match(/<input[^>]*aria-label="방문일"[^>]*>/)?.[0]
    expect(input).toContain('value="2028-02-29"')
    expect(input).toContain('inputMode="numeric"')
    expect(html).toContain('aria-label="방문일 달력 열기"')
    expect(html).toContain('aria-expanded="false"')
  })

  it("숙박 시작일과 종료일을 구분해 입력할 수 있어요", () => {
    const html = renderToStaticMarkup(
      createElement(DatePicker, {
        mode: "range",
        label: "숙박 기간",
        value: { from: new Date(2027, 11, 31), to: new Date(2028, 0, 1) },
        onChange: () => {},
      })
    )
    const inputs = html.match(/<input[^>]*>/g) ?? []
    expect(inputs).toHaveLength(2)
    expect(inputs[0]).toContain('aria-label="숙박 기간 시작일"')
    expect(inputs[0]).toContain('value="2027-12-31"')
    expect(inputs[1]).toContain('aria-label="숙박 기간 종료일"')
    expect(inputs[1]).toContain('value="2028-01-01"')
  })
})

describe("Time Field", () => {
  it.each([
    ["00:00", "오전 12시"],
    ["12:00", "오후 12시"],
  ])("%s를 12시간 표기로 읽으면 %s예요", (value, text) => {
    const html = renderToStaticMarkup(
      createElement(TimeField, {
        label: "알림 시간",
        hourCycle: 12,
        value,
        onChange: () => {},
      })
    )
    const hour = html.match(/<input[^>]*aria-label="시"[^>]*>/)?.[0]
    expect(hour).toContain('value="12"')
    expect(hour).toContain(`aria-valuetext="${text}"`)
  })

  it("24시간 표기에서 시와 분을 각각 두 자리로 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(TimeField, {
        label: "출발 시각",
        value: "23:05",
        onChange: () => {},
      })
    )
    const parts = html.match(/<input[^>]*role="spinbutton"[^>]*>/g) ?? []
    expect(parts).toHaveLength(2)
    expect(parts[0]).toContain('aria-label="시"')
    expect(parts[0]).toContain('value="23"')
    expect(parts[1]).toContain('aria-label="분"')
    expect(parts[1]).toContain('value="05"')
    expect(html).not.toContain("오전·오후 바꾸기")
  })
})
