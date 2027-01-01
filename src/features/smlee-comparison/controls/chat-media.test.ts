import { describe, expect, it } from "vitest"

import {
  catalog,
  componentGroups,
  isComponentId,
} from "@/config/component-menu"

describe("대화와 미디어", () => {
  it("일곱 항목을 목록에 정해진 순서로 표시해요", () => {
    const group = componentGroups.find(({ title }) => title === "대화와 미디어")
    expect(group?.ids).toEqual([
      "chat-message",
      "markdown",
      "streaming-text",
      "prompt-input",
      "agent-progress",
      "speech-input",
      "audio-player",
    ])
  })

  it("전체 68개 화면은 각각 하나의 메뉴 항목과 고유한 주소를 가져요", () => {
    const ids = componentGroups.flatMap(({ ids }) => [...ids])
    expect(ids).toHaveLength(68)
    expect(new Set(ids).size).toBe(68)
    expect([...ids].sort()).toEqual(Object.keys(catalog).sort())
    const paths = ids.map((id) => {
      expect(isComponentId(id)).toBe(true)
      expect(catalog[id].href).toBe("/components/view/" + id)
      return catalog[id].href
    })
    expect(new Set(paths).size).toBe(68)
  })
})
