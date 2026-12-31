import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { colorStyle, getPalette, siteColorStyle } from "../color-tokens"
import { buttonContrast } from "./palette"

describe("색상 가이드", () => {
  const css = readFileSync(
    new URL("../comparison.module.css", import.meta.url),
    "utf8"
  )

  it("포털과 예시의 색상은 사이트의 배경과 테두리 변수를 덮어쓰지 않아요", () => {
    const styles = [
      siteColorStyle,
      colorStyle(getPalette("light", false)),
      colorStyle(getPalette("dark", true)),
    ]
    for (const style of styles) {
      for (const name of [
        "background",
        "border",
        "surface",
        "text",
        "text-secondary",
      ]) {
        expect(style).not.toHaveProperty("--" + name)
      }
    }
  })

  it("포털은 사이트 테마에 따라 색상을 바꿔요", () => {
    expect(siteColorStyle).toMatchObject({
      "--primary": "light-dark(#0084FF, #56ADFF)",
      "--danger": "#DB3241",
      "--warning": "light-dark(#FFB800, #FFC533)",
      "--danger-text": "light-dark(#B52235, #FFABB5)",
      "--success-text": "light-dark(#087950, #70E0B1)",
      "--warning-text": "light-dark(#985800, #FFC878)",
      "--guide-link": "light-dark(#0056B3, #97CEFF)",
      "--control-track": "light-dark(#D3D9E2, #495363)",
      "--toast-neutral": "light-dark(#495363, #D3D9E2)",
    })
  })

  it.each([
    ["light", false, "3.66", "3.05"],
    ["dark", false, "6.71", "5.23"],
    ["light", true, "7.04", "7.04"],
    ["dark", true, "9.59", "9.59"],
  ] as const)(
    "기본형의 %s 색상과 버튼 대비를 확인해요 (기기 설정 적용 %s)",
    (theme, high, rest, pressed) => {
      const blocks = Array.from(css.matchAll(/([^{}]+)\{([^{}]+)\}/g))
      const tokens = new Map<string, string>()
      for (const [, selector, rules] of blocks) {
        if (!selector.includes(".root")) continue
        if (selector.includes("dark") && theme === "light") continue
        if (selector.includes("data-contrast") && !high) continue
        for (const [, key, hex] of rules.matchAll(
          /--([a-z-]+): (#[0-9a-f]+);/g
        )) {
          tokens.set(
            key,
            (hex.length === 4 ? hex.replace(/\w/g, "$&$&") : hex).toUpperCase()
          )
        }
      }
      const palette = getPalette(theme, high)
      const comparisonRoles = [
        "primary",
        "on-primary",
        "paper",
        "ink",
        "muted",
        "soft",
        "rail",
        "danger-text",
      ] as const
      for (const role of comparisonRoles)
        expect(palette[role]).toBe(tokens.get(role))
      expect(colorStyle(palette)).toMatchObject({
        "--danger": "#DB3241",
        "--success": "#008459",
        "--warning": theme === "light" ? "#FFB800" : "#FFC533",
        "--danger-text": theme === "light" ? "#B52235" : "#FFABB5",
        "--success-text": theme === "light" ? "#087950" : "#70E0B1",
      })
      const ratio = buttonContrast(theme, high)
      expect(ratio.rest.toFixed(2)).toBe(rest)
      expect(ratio.pressed.toFixed(2)).toBe(pressed)
    }
  )
})
