import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { catalog, componentGroups } from "@/config/component-menu"

import { KPIPreview } from "../components/metric-examples"
import { TableExamples } from "../components/table-examples"
import { DataGrid } from "./data-grid"
import { KPI } from "./kpi"
import { NumberValue } from "./number-value"

const content = (html: string) => html.replace(/<[^>]+>/g, "")

describe("숫자와 표", () => {
  it("네 컴포넌트의 상세 주소를 목록에 연결해요", () => {
    const group = componentGroups.find(({ title }) => title === "숫자와 표")
    expect(group?.ids).toEqual(["number-value", "kpi", "table", "data-grid"])
    for (const id of group?.ids ?? []) {
      expect(catalog[id].href).toBe(`/components/view/${id}`)
    }
  })
})

describe("Number Value", () => {
  it("음수의 부호와 고정 소수 자릿수, 단위를 함께 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(NumberValue, { value: -1234.5, digits: 2, unit: "kg" })
    )
    expect(content(html)).toBe("-1,234.50kg")
  })

  it("통화에 맞는 소수 자릿수를 사용해요", () => {
    const html = renderToStaticMarkup(
      createElement(NumberValue, { value: 1234, currency: "USD" })
    )
    expect(html).toContain("$1,234.00")
  })

  it.each([null, undefined, NaN, Infinity])(
    "값이 %s이면 단위를 숨겨요",
    (value) => {
      const html = renderToStaticMarkup(
        createElement(NumberValue, { value, unit: "원" })
      )
      expect(content(html)).toBe("값 없음")
    }
  )
})

describe("KPI", () => {
  it("추이선의 각 날짜와 값을 읽고 같은 값도 수평선으로 표시해요", () => {
    const trend = ["첫날", "둘째 날"].map((label) => ({ label, value: 3.2 }))
    const html = renderToStaticMarkup(
      createElement(KPI, {
        label: "대기 시간",
        value: 3.2,
        previous: 4,
        digits: 1,
        unit: "분",
        period: "지난주",
        better: "down",
        trend,
      })
    )
    expect(html).toContain('data-slot="sparkline"')
    expect(html).toContain('aria-label="첫날, 3.2분"')
    expect(html).toContain('aria-label="둘째 날, 3.2분"')
    expect(html).not.toMatch(/NaN|Infinity/)
    expect(html.match(/tabindex="0"/g)).toHaveLength(1)
  })
  it.each([{ values: [] }, { values: [3] }, { values: [3, Number.NaN] }])(
    "추이를 그릴 수 없으면 현재 지표만 표시해요 (%j)",
    ({ values }) => {
      const html = renderToStaticMarkup(
        createElement(KPI, {
          label: "대기 시간",
          value: 3,
          previous: 4,
          unit: "분",
          period: "지난주",
          better: "down",
          trend: values.map((value, i) => ({ label: String(i + 1), value })),
        })
      )
      expect(html).not.toContain('data-slot="sparkline"')
      expect(content(html)).toContain("지난주 대비")
    }
  )

  const metric = (value: number, previous: number, digits = 0) =>
    renderToStaticMarkup(
      createElement(KPI, {
        label: "평균 대기 시간",
        value,
        previous,
        digits,
        unit: "분",
        period: "지난주",
        better: "down",
      })
    )

  it("방문자 증가량을 축약하지 않고 개선 배지에 표시해요", () => {
    const html = renderToStaticMarkup(createElement(KPIPreview))
    expect(html).toContain('data-slot="badge" data-tone="success"')
    expect(content(html)).toContain("160명증가 · 개선")
  })

  it("기준값이 0이면 늘어난 양을 단위와 함께 알려줘요", () => {
    const html = metric(4, 0)
    expect(html).toContain("지난주 대비")
    expect(html).toContain('data-tone="danger"')
    expect(content(html)).toContain("4분증가 · 악화")
  })

  it("소수 둘째 자리로 반올림한 현재값과 증감량을 일치시켜요", () => {
    const html = content(metric(1.005, 0, 2))
    expect(html).toContain("1.01분지난주 대비1.01분증가")
  })

  it("반올림한 두 값이 같으면 변화 없음을 표시해요", () => {
    expect(metric(1.014, 1.005, 2)).toContain("변화 없음")
  })

  it("수치가 같으면 증감 없이 변화 없음을 표시해요", () => {
    const html = metric(4, 4)
    expect(html).toContain('data-tone="neutral"')
    expect(html).toContain("변화 없음")
    expect(html).not.toMatch(/증가|감소|<svg/)
  })

  it("대기 시간이 줄면 감소와 개선을 함께 알려줘요", () => {
    const html = metric(4, 6)
    expect(html).toContain('data-tone="success"')
    expect(content(html)).toContain("2분감소 · 개선")
  })
})

describe("Table", () => {
  it("정렬할 수 있는 열 제목만 버튼으로 제공해요", () => {
    const html = renderToStaticMarkup(createElement(TableExamples))
    const header = html.match(/<thead[^>]*>.*?<\/thead>/)?.[0]
    expect(header).toMatch(/<button[^>]*>날짜/)
    expect(header).toMatch(/<button[^>]*>금액/)
    expect(header).not.toMatch(/<button[^>]*>도서/)
  })

  it("일부 행을 선택하면 전체 선택의 중간 상태와 합계를 보여줘요", () => {
    const html = renderToStaticMarkup(createElement(TableExamples))
    const check = html.match(/<button[^>]*aria-label="전체 선택"[^>]*>/)?.[0]
    expect(check).toContain('aria-checked="mixed"')
    const footer = html.match(/<tfoot[^>]*>.*?<\/tfoot>/)?.[0]
    expect(content(footer ?? "")).toContain("2건 선택합계 21,000원")
  })
})

describe("Data Grid", () => {
  const rows = [
    { id: "a", name: "카메라", status: "대여 중" },
    { id: "b", name: "삼각대", status: "대여 가능" },
  ]

  it("선택과 정렬을 지원해도 첫 장비명 한 곳에서 Tab으로 진입해요", () => {
    const html = renderToStaticMarkup(
      createElement(DataGrid, {
        label: "장비",
        rows,
        selectable: true,
        onCommit: () => {},
      })
    )
    const targets = html.match(/<[^>]*tabindex="0"[^>]*>/g) ?? []
    expect(targets).toHaveLength(1)
    expect(targets[0]).toContain('role="gridcell"')
    expect(targets[0]).toContain('aria-readonly="false"')
    expect(html).toMatch(
      /<td[^>]*aria-readonly="true"[^>]*>[^<]*<[^>]*>대여 중/
    )
  })

  it("항목이 없으면 빈 상태를 안내해요", () => {
    const html = renderToStaticMarkup(
      createElement(DataGrid, { label: "장비", rows: [], onCommit: () => {} })
    )
    expect(html).toContain('role="status"')
    expect(html).toContain("표시할 항목이 없어요")
    expect(html).not.toContain('role="grid"')
  })
})
