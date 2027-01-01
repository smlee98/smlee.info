import { describe, expect, it } from "vitest"

import { isComponentId } from "@/config/component-menu"

import { guideGroups } from "./guide"
import { relatedComponents } from "./related-components"
import { documents, topics } from "./topics"

describe("디자인 기준 메뉴", () => {
  it("개요와 메뉴의 순서가 같고 새 주제가 해당 그룹에 있어요", () => {
    expect(guideGroups.flatMap(({ ids }) => ids)).toEqual(topics)
    expect(
      guideGroups.find(({ title }) => title === "시각 디자인")?.ids
    ).toContain("data-visualization")
    expect(
      guideGroups.find(({ title }) => title === "사용자 경험")?.ids
    ).toContain("validation")
    expect(documents["data-visualization"].href).toBe(
      "/foundation/data-visualization"
    )
    expect(documents.validation.href).toBe("/foundation/validation")
  })

  it("모든 주제에 서로 다른 실제 컴포넌트를 연결해요", () => {
    for (const topic of topics) {
      const ids = relatedComponents[topic]
      expect(ids.length).toBeGreaterThanOrEqual(2)
      expect(ids.length).toBeLessThanOrEqual(3)
      expect(new Set<string>(ids).size).toBe(ids.length)
      expect(ids.every(isComponentId)).toBe(true)
    }
  })
})
