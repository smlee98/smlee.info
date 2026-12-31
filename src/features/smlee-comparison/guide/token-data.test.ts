import { describe, expect, it } from "vitest"

import { curves, rhythms } from "../state"
import { getGuideColors, getPalette } from "./palette"
import { getTokens, searchTokens } from "./token-data"

describe("디자인 토큰", () => {
  it.each([
    ["light", false, "blue-500", "#0084FF"],
    ["dark", false, "blue-300", "#56ADFF"],
    ["light", true, "blue-700", "#0056B3"],
    ["dark", true, "blue-200", "#97CEFF"],
  ] as const)(
    "색상 역할과 기본 토큰을 연결해요 (%s, 기기 설정 적용 %s)",
    (theme, contrast, base, value) => {
      const tokens = getTokens(theme, contrast)
      const colors = tokens.filter((token) => token.category === "색상")
      expect(colors.map((token) => token.name)).toEqual(
        getGuideColors(theme, contrast).map(({ name }) => name)
      )
      const palette = getPalette(theme, contrast)
      for (const [name, key] of Object.entries({
        primary: "primary",
        "on-primary": "on-primary",
        background: "paper",
        surface: "soft",
        border: "rail",
        text: "ink",
        "text-secondary": "muted",
        success: "success",
        warning: "warning",
        danger: "danger",
      } as const)) {
        expect(colors.find((token) => token.name === name)?.value).toBe(
          palette[key]
        )
      }
      expect(colors.map((token) => token.name)).toEqual([
        "primary",
        "on-primary",
        "background",
        "surface",
        "border",
        "text",
        "text-secondary",
        "success",
        "warning",
        "danger",
      ])
      expect(colors[0]).toMatchObject({ name: "primary", base, value })
      expect(colors[1].base).toBe(colors[2].base)
      expect(new Set(tokens.map((token) => token.name)).size).toBe(
        tokens.length
      )
    }
  )

  it("글자, 간격과 형태, 모션은 테마와 기기 설정을 바꿔도 같은 값을 써요", () => {
    const fixed = getTokens("light", false).filter(
      (token) => token.category !== "색상"
    )
    expect(
      getTokens("dark", true).filter((token) => token.category !== "색상")
    ).toEqual(fixed)
    expect(fixed).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "button-gap", value: "12px" }),
        expect.objectContaining({ name: "button-size", value: "16px" }),
        expect.objectContaining({
          name: "press-ms",
          value: rhythms["1"].press + "ms",
        }),
        expect.objectContaining({ name: "switch-curve", value: curves["3"] }),
      ])
    )
  })

  const tokens = getTokens("light", false)
  it.each([
    ["  강조색 ", ["primary", "on-primary"]],
    ["--PRIMARY 색상", ["primary"]],
    ["blue-500", ["primary"]],
    ["#0084ff", ["primary"]],
    ["0084FF", ["primary"]],
    ["white", ["on-primary", "background"]],
    ["모션 200ms", ["press-ms", "release-ms"]],
    ["간격 12px", ["button-gap"]],
    ["없는 토큰", []],
  ] as const)("검색어 %s에 맞는 토큰을 찾아요", (query, names) => {
    expect(searchTokens(tokens, query).map((token) => token.name)).toEqual(
      names
    )
  })

  it("빈 검색어는 전체 목록을 보여줘요", () => {
    expect(searchTokens(tokens, "")).toEqual(tokens)
    expect(searchTokens(tokens, "  \t ")).toEqual(tokens)
    expect(searchTokens([], "primary")).toEqual([])
  })
})
