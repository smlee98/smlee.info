import { describe, expect, it } from "vitest"

import {
  inside,
  pointerAction,
  sliderValue,
  switchOffset,
  switchPosition,
  switchResult,
  switchTravel,
} from "./gesture"

describe("저장 버튼", () => {
  const rect = { left: 8, top: 24, right: 120, bottom: 72 } as DOMRect

  it("놓는 위치가 버튼 바깥이면 활성화하지 않아요", () => {
    expect(inside(rect, 60, 48)).toBe(true)
    expect(inside(rect, 121, 48)).toBe(false)
    expect(inside(rect, 60, 73)).toBe(false)
  })
})

describe("스위치", () => {
  it.each([false, true])("좌우 여백과 중앙이 대칭이에요. RTL %s", (rtl) => {
    const root = { left: 100, right: 151 }
    const starts = rtl ? [126, 114.5, 103] : [103, 114.5, 126]
    expect(
      starts.map((left) =>
        switchOffset(root, { left, right: left + 22 }, 3, rtl)
      )
    ).toEqual([0, 11.5, 23])
  })

  it.each([
    [false, 0, 11.5, false],
    [false, 0, 12, true],
    [true, 23, -11.5, true],
    [true, 23, -12, false],
  ] as const)(
    "처음 %s, 이동 %s + %s 후 %s",
    (checked, start, delta, expected) => {
      expect(switchResult(checked, switchPosition(start, delta, 23), 23)).toBe(
        expected
      )
    }
  )

  it("이동 거리를 제한하고 시작 위치로 돌아오면 원래 값을 유지해요", () => {
    expect(switchPosition(0, -80, 23)).toBe(0)
    expect(switchPosition(23, 80, 23)).toBe(23)
    expect(switchResult(false, switchPosition(0, 0, 23), 23)).toBe(false)
    expect(switchResult(true, switchPosition(23, 0, 23), 23)).toBe(true)
  })
})

describe("슬라이더", () => {
  const volumeAt = (x: number) => sliderValue(x, 100, 360, 0, 100, 5, 20)

  it("양쪽 끝의 손잡이 중심을 기준으로 0부터 100까지 5씩 이동해요", () => {
    expect([50, 110, 246, 331, 161, 450, 510].map(volumeAt)).toEqual([
      0, 0, 40, 65, 15, 100, 100,
    ])
    expect(volumeAt(118)).toBe(0)
    expect(volumeAt(119)).toBe(5)
  })

  it("비교 도구의 다른 최댓값과 소수 단계도 맞춰요", () => {
    expect(sliderValue(180, 0, 360, 0, 240, 5, 20)).toBe(120)
    expect(sliderValue(180, 0, 360, 0, 120, 5, 20)).toBe(60)
    expect(sliderValue(78, 0, 360, 0, 1, 0.1, 20)).toBe(0.2)
  })
})

describe("터치 방향", () => {
  it("세로 스크롤과 수평 입력을 구분하고 드래그는 해제까지 유지해요", () => {
    expect(pointerAction(4, 4, true, false)).toBe("hold")
    expect(pointerAction(4, 5, true, false)).toBe("scroll")
    expect(pointerAction(5, 4, true, false)).toBe("drag")
    expect(pointerAction(0, 20, true, true)).toBe("drag")
    expect(pointerAction(0, 20, false, false)).toBe("hold")
  })
})

describe("가로로 넓은 손잡이", () => {
  it.each([false, true])(
    "손잡이 폭과 여백으로 이동량을 정해요. RTL %s",
    (rtl) => {
      const root = { left: 100, right: 163, width: 63 }
      const thumb = { left: rtl ? 124 : 102, right: rtl ? 161 : 139, width: 37 }
      const travel = switchTravel(root, thumb, 2)
      expect(travel).toBe(22)
      expect(switchOffset(root, thumb, 2, rtl)).toBe(0)
      const end = { left: rtl ? 102 : 124, right: rtl ? 139 : 161 }
      expect(switchOffset(root, end, 2, rtl)).toBe(travel)
      expect(switchPosition(0, 90, travel)).toBe(22)
      expect(switchPosition(22, -90, travel)).toBe(0)
      expect(switchResult(false, 11, travel)).toBe(false)
      expect(switchResult(true, 11, travel)).toBe(true)
      expect(switchResult(false, 11.01, travel)).toBe(true)
      expect(switchResult(true, 10.99, travel)).toBe(false)
    }
  )
  it.each([20, 34, 36, 42])(
    "폭 %i의 가장자리에서 잡아도 첫 위치와 양 끝값을 유지해요",
    (width) => {
      const value = (x: number) => sliderValue(x, 100, 360, 0, 100, 5, width)
      const center = 100 + width / 2 + (360 - width) * 0.4
      const offset = width / 2 - 1
      expect(value(center + offset - offset)).toBe(40)
      expect(value(center - offset + offset)).toBe(40)
      expect(value(100 + width / 2)).toBe(0)
      expect(value(460 - width / 2)).toBe(100)
      expect(value(280)).toBe(50)
      expect(value(center + (360 - width) * 0.25)).toBe(65)
    }
  )
})
