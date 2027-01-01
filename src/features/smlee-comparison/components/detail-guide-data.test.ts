import { describe, expect, it } from "vitest"

import { catalog, componentIds, isComponentId } from "@/config/component-menu"

import { isTopicId } from "../guide/topics"
import { guides, type DetailGuide } from "./detail-guide-data"

describe("컴포넌트 상세의 사용 기준과 속성", () => {
  it("전체 71개 상세 화면에 사용 기준과 속성 정보가 있어요", () => {
    expect(Object.keys(guides)).toHaveLength(71)
    expect(Object.keys(guides).sort()).toEqual([...componentIds].sort())
  })

  it.each(componentIds)("%s의 사용 기준과 관련 링크가 유효해요", (id) => {
    const { criteria, related, topic, properties }: DetailGuide = guides[id]
    expect(criteria).toHaveLength(2)
    expect(new Set(criteria.map(([title]) => title)).size).toBe(2)
    for (const [title, description] of criteria) {
      expect(title.trim()).not.toBe("")
      expect(description.trim()).not.toBe("")
    }
    expect(isComponentId(related)).toBe(true)
    expect(catalog[related].href).not.toBe(catalog[id].href)
    expect(isTopicId(topic)).toBe(true)
    expect(properties.length).toBeGreaterThan(0)
    const names = properties.flatMap(({ name }) =>
      name.split(",").map((part) => part.trim())
    )
    expect(new Set(names).size).toBe(names.length)
    expect(names).not.toContain("")
    for (const { type, description, defaultValue } of properties) {
      expect(type.trim()).not.toBe("")
      expect(description.trim()).not.toBe("")
      if (defaultValue !== undefined) expect(defaultValue.trim()).not.toBe("")
    }
  })
})
