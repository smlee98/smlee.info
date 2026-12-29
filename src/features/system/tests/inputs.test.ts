import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Calendar } from "@/components/ui/calendar"
import {
  AreaChart,
  BarChart,
  chartNumber,
  PieChart,
} from "@/components/ui/chart"
import { colorHex } from "@/components/ui/color-picker"
import { filterItems } from "@/components/ui/list-box"
import { parseRichText } from "@/components/ui/rich-text-editor"

describe("design system inputs and charts", () => {
  it("parses the supported editor marks without interpreting literal HTML", () => {
    expect(
      parseRichText("**_강조_** \\_문자 <img src=x>\n- 첫 줄\n- 다음 줄")
    ).toEqual([
      {
        type: "paragraph",
        content: [
          { text: "강조", bold: true, italic: true },
          { text: " " },
          { text: "_" },
          { text: "문자 <img src=x>" },
        ],
      },
      {
        type: "list",
        ordered: false,
        items: [[{ text: "첫 줄" }], [{ text: "다음 줄" }]],
      },
    ])
  })
  it("matches canonically equivalent Korean input and trimmed case-insensitive queries", () => {
    const items = [{ value: "design", label: "디자인 / Design" }]
    expect(filterItems(items, "디자인".normalize("NFD"))).toEqual(items)
    expect(filterItems(items, " DESIGN ")).toEqual(items)
    expect(filterItems(items, "개발")).toEqual([])
  })
  it("serializes opacity and HSV color accurately", () => {
    expect(colorHex({ h: 0, s: 100, v: 100, a: 1 })).toBe("#ff0000")
    expect(colorHex({ h: 120, s: 100, v: 100, a: 0.5 })).toBe("#00ff0080")
    expect(colorHex({ h: 240, s: 100, v: 0, a: 0 })).toBe("#00000000")
  })
  it("marks leap day as selected and disabled dates as unavailable", () => {
    const html = renderToStaticMarkup(
      createElement(Calendar, {
        selected: new Date(2028, 1, 29),
        disabled: (date: Date) => date.getDate() === 25,
      })
    )
    expect(html).toMatch(/data-day="2028-02-29"[^>]+aria-pressed="true"/)
    expect(html).toMatch(/data-day="2028-02-25"[^>]+aria-disabled="true"/)
  })
  it("distinguishes missing from zero and handles negatives without invalid SVG geometry", () => {
    expect(chartNumber(0)).toBe(0)
    expect(chartNumber(NaN)).toBeNull()
    expect(chartNumber("12")).toBeNull()
    const data = [
      { label: "월", v: 0 },
      { label: "화", v: null },
      { label: "수", v: -12 },
    ]
    const series = [{ key: "v", label: "익일" }]
    for (const chart of [
      createElement(AreaChart, { data, series, title: "영역" }),
      createElement(BarChart, { data, series, title: "막대" }),
      createElement(PieChart, { data, series, title: "원", innerRadius: 0 }),
    ]) {
      const html = renderToStaticMarkup(chart)
      expect(html).toContain("값 없음")
      expect(html).toContain("-12")
      expect(html).not.toMatch(/NaN|Infinity|height="-/)
    }
  })

  it("renders loading, empty and error chart states without putting a focus target on blank geometry", () => {
    const props = { data: [], series: [], title: "지표" }
    const empty = renderToStaticMarkup(createElement(BarChart, props))
    const loading = renderToStaticMarkup(
      createElement(BarChart, { ...props, loading: true })
    )
    const error = renderToStaticMarkup(
      createElement(BarChart, { ...props, error: "요청을 완료하지 못했어요." })
    )
    expect(empty).toContain("표시할 데이터가 없어요.")
    expect(loading).toContain('role="status"')
    expect(error).toContain('role="alert"')
    for (const html of [empty, loading, error])
      expect(html).not.toContain('tabindex="0"')
  })
})
