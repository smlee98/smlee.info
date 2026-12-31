import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { buttonContrast, getPalette, roles } from "./palette"

describe("색상 가이드", () => {
  const css = readFileSync(
    new URL("../comparison.module.css", import.meta.url),
    "utf8"
  )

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
      for (const [role] of roles) expect(palette[role]).toBe(tokens.get(role))
      const ratio = buttonContrast(theme, high)
      expect(ratio.rest.toFixed(2)).toBe(rest)
      expect(ratio.pressed.toFixed(2)).toBe(pressed)
    }
  )
})
