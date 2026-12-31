import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { buttonSamples, pressedColor, whiteContrast } from "./palette"

describe("밝은 화면의 버튼 대비", () => {
  it("기존 색과 누름 혼합 비율을 기본형 스타일과 대조해요", () => {
    const theme = readFileSync(
      new URL("../comparison.module.css", import.meta.url),
      "utf8"
    )
    const controls = readFileSync(
      new URL("../controls/controls.module.css", import.meta.url),
      "utf8"
    )
    const root = theme.match(/\.root\s*\{([^}]+)\}/)?.[1]
    expect(root).toContain(
      "--primary: " + buttonSamples[0].rest.toLowerCase() + ";"
    )
    expect(root).toContain("--on-primary: #fff;")
    expect(controls).toContain(
      "--overlay: color-mix(in srgb, var(--sample-ink) 85%, var(--sample-fg));"
    )
  })

  it("실제 8비트 색으로 평소와 누를 때의 대비를 계산해요", () => {
    const [a, b] = buttonSamples
    expect([
      a.rest,
      a.pressed,
      a.restRatio.toFixed(2),
      a.pressedRatio.toFixed(2),
    ]).toEqual(["#0084FF", "#2696FF", "3.66", "3.05"])
    expect([
      b.rest,
      b.pressed,
      b.restRatio.toFixed(2),
      b.pressedRatio.toFixed(2),
    ]).toEqual(["#0061BC", "#2679C6", "6.11", "4.53"])
    expect(b.restRatio).toBeGreaterThanOrEqual(4.5)
    expect(b.pressedRatio).toBeGreaterThanOrEqual(4.5)
    expect(whiteContrast(pressedColor([0, 97, 188]))).toBeGreaterThanOrEqual(
      4.5
    )
  })

  it("다음으로 밝은 색은 반올림 이전의 대비가 기준에 미달해요", () => {
    const blue = 189
    const next = pressedColor([0, Math.round((blue * 132) / 255), blue])
    const [r, g, b] = next
    const ratio = whiteContrast(next)
    expect(ratio.toFixed(2)).toBe("4.50")
    expect(ratio).toBeLessThan(4.5)
    expect(
      whiteContrast([Math.round(r), Math.round(g), Math.round(b)])
    ).toBeLessThan(4.5)
  })
})
