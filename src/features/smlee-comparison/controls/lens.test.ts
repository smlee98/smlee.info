import { describe, expect, it } from "vitest"

import { spring, stretchTarget } from "./lens"

describe("손잡이의 탄성", () => {
  it("좌우 속도가 같으면 같은 비율로 늘어나고 최대 1.35를 넘지 않아요", () => {
    expect(stretchTarget(0)).toBe(1)
    expect(stretchTarget(-100)).toBeCloseTo(1.09)
    expect(stretchTarget(100)).toBeCloseTo(1.09)
    expect(stretchTarget(900)).toBe(1.35)
  })
  it("들어 올린 손잡이가 빠르게 기준 크기로 돌아와요", () => {
    const raised = spring(0, 0, 1, 220, 22, 0.28)
    expect(raised.position).toBeCloseTo(1, 1)
    const settled = spring(raised.position, raised.velocity, 0, 220, 22, 0.8)
    expect(Math.abs(settled.position)).toBeLessThan(0.0001)
  })
  it("프레임이 지연돼도 탄성이 발산하지 않아요", () => {
    const state = spring(1, 0, 1.35, 320, 9, 0.5)
    expect(state.position).toBeGreaterThan(1.2)
    expect(state.position).toBeLessThan(1.5)
  })
})
