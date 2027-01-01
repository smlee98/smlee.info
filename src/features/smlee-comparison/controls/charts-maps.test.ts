import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { catalog, componentGroups } from "@/config/component-menu"

import { BarChart, LineChart } from "./chart"
import { GitHubContributions } from "./github-contributions"
import { Map } from "./map"
import { PieChart } from "./pie-chart"
import { RadarChart } from "./radar-chart"

const content = (html: string) => html.replace(/<[^>]+>/g, "")

describe("차트와 지도", () => {
  it("여섯 컴포넌트의 상세 주소를 목록에 연결해요", () => {
    const group = componentGroups.find(({ title }) => title === "차트와 지도")
    expect(group?.ids).toEqual([
      "line-chart",
      "bar-chart",
      "pie-chart",
      "radar-chart",
      "github-contributions",
      "map",
    ])
    for (const id of group?.ids ?? []) {
      expect(catalog[id].href).toBe(`/components/view/${id}`)
    }
  })
})

describe("Line Chart", () => {
  it("기록이 없는 날에 선을 끊고 0건인 날은 관측값으로 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(LineChart, {
        label: "방문 추이",
        labels: ["월", "화", "수", "목", "금"],
        series: [{ label: "방문", values: [18, 24, null, 0, 30] }],
      })
    )
    expect(html).toContain('aria-label="수, 방문 기록 없음"')
    expect(html).toContain('aria-label="목, 방문 0건"')
    const lines = html.match(/<path\b[^>]*fill="none"[^>]*>/g) ?? []
    expect(lines).toHaveLength(2)
  })

  it("누적 영역에서 각 경로의 값과 합계를 함께 읽을 수 있어요", () => {
    const html = renderToStaticMarkup(
      createElement(LineChart, {
        label: "유입 경로",
        labels: ["월", "화"],
        series: [
          { label: "검색", values: [20, 32] },
          { label: "추천", values: [null, 16] },
        ],
        mode: "stack",
      })
    )
    expect(html).toContain('aria-label="화, 검색 32건, 추천 16건, 합계 48건"')
    expect(html).toContain(
      'aria-label="월, 검색 20건, 추천 기록 없음, 합계 기록 없음"'
    )
  })
})

describe("Bar Chart", () => {
  it("재고 감소, 변화 없음, 누락을 서로 다른 값으로 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(BarChart, {
        label: "재고 변화",
        unit: "권",
        items: [
          { label: "성수", value: -3 },
          { label: "연남", value: 0 },
          { label: "가산", value: null },
        ],
      })
    )
    expect(content(html)).toContain("성수-3연남0가산—")
    expect(html).toContain('aria-label="성수 -3권"')
    expect(html).toContain('aria-label="연남 0권"')
    expect(html).toContain('aria-label="가산 값 없음"')
  })
})

describe("Pie Chart", () => {
  it("전체 건수와 항목별 비율을 함께 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(PieChart, {
        label: "유입 경로",
        items: [
          { label: "검색", value: 174 },
          { label: "대화", value: 26 },
        ],
      })
    )
    expect(content(html)).toContain("200건전체")
    expect(html).toContain('aria-label="대화 26건 13%"')
  })

  it("달성률은 항목별 목표를 기준으로 계산해요", () => {
    const html = renderToStaticMarkup(
      createElement(PieChart, {
        label: "분기별 목표",
        mode: "goals",
        items: [
          { label: "첫 결제", value: 46, target: 50 },
          { label: "재구매", value: 29, target: 50 },
        ],
      })
    )
    expect(html).toContain('aria-label="재구매 29건 / 50건 58%"')
    expect(html).toContain('aria-label="첫 결제 46건 / 50건 92%"')
  })

  it.each([0, -1, NaN])(
    "유효한 비율을 계산할 수 없으면 빈 상태를 표시해요",
    (value) => {
      const html = renderToStaticMarkup(
        createElement(PieChart, {
          label: "가입자",
          items: [{ label: "개인", value }],
        })
      )
      expect(html).toContain('role="status"')
      expect(html).toContain("표시할 데이터가 없어요")
      expect(html).not.toContain("<circle")
    }
  )
})

describe("Radar Chart", () => {
  it("각 항목의 접근 가능한 이름에 두 기간의 점수를 함께 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(RadarChart, {
        label: "개편 전후 평가",
        axes: ["속도", "안정성", "디자인", "가격", "기능"],
        series: [
          { label: "개편 후", scores: [4, 4, 5, 3, 4] },
          { label: "개편 전", scores: [3, 3, 2, 4, 4] },
        ],
      })
    )
    expect(html).toContain('aria-label="디자인 개편 후 5점 개편 전 2점"')
    expect(html).toContain('aria-label="가격 개편 후 3점 개편 전 4점"')
  })
})

describe("GitHub Contributions", () => {
  const days = [
    { date: "2024-02-27", count: 0, level: 0 },
    { date: "2024-02-29", count: 7, level: 4 },
    { date: "2024-03-01", count: 2, level: 1 },
  ]

  it("윤일과 빠진 날짜를 포함해 0건과 기록 없음을 구분해요", () => {
    const html = renderToStaticMarkup(
      createElement(GitHubContributions, { days })
    )
    expect(html).toContain('aria-label="2024.02.27 화요일 0건"')
    expect(html).toContain('aria-label="2024.02.28 수요일 기록 없음"')
    expect(html).toContain('aria-label="2024.02.29 목요일 7건"')
    expect(content(html)).toContain("4일간 9건")
  })

  it("선택한 날짜 한 곳에서만 Tab으로 활동 그래프에 진입해요", () => {
    for (const selectedDate of ["2024-02-27", "2024-02-29"]) {
      const html = renderToStaticMarkup(
        createElement(GitHubContributions, { days, selectedDate })
      )
      const targets = html.match(/<button[^>]*tabindex="0"[^>]*>/g) ?? []
      expect(targets).toHaveLength(1)
      expect(targets[0]).toContain('data-date="' + selectedDate + '"')
    }
  })

  it("선택한 달의 합계와 해당 달의 마지막 날짜 한 곳에만 Tab 진입점을 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(GitHubContributions, { days, month: "02" })
    )
    expect(content(html)).toContain("2월 7건")
    const targets = html.match(/<button[^>]*tabindex="0"[^>]*>/g) ?? []
    expect(targets).toHaveLength(1)
    expect(targets[0]).toContain('data-date="2024-02-29"')
  })
})

describe("Map", () => {
  it("지도와 목록에 같은 장소의 선택 버튼을 제공해요", () => {
    const html = renderToStaticMarkup(
      createElement(Map, {
        regions: [
          {
            name: "호수공원",
            places: [{ id: "library", name: "도서관", x: 22, y: 35 }],
          },
        ],
        showList: true,
      })
    )
    expect(html).toContain('aria-label="지도에서 장소 선택"')
    expect(html).toContain('aria-label="장소 목록"')
    const choices =
      html.match(/<button[^>]*aria-pressed="false"[^>]*>.*?<\/button>/g) ?? []
    expect(choices.map(content)).toEqual(["도서관", "도서관"])
  })

  it("등록된 장소가 없으면 다른 지역을 선택하도록 안내해요", () => {
    const html = renderToStaticMarkup(
      createElement(Map, {
        regions: [{ name: "숲길공원", places: [] }],
        showList: true,
      })
    )
    expect(html).toContain('role="status"')
    expect(html).toContain("등록된 장소가 없어요")
    expect(html).not.toContain('aria-label="지도에서 장소 선택"')
  })
})
