import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import {
  NumberRoll,
  type NumberRollProps,
} from "@/registry/components/number-roll"

function render(props: NumberRollProps) {
  const html = renderToStaticMarkup(createElement(NumberRoll, props))
  const label = html.match(/class="sr-only">([^<]+)/)?.[1]
  const visuals = html
    .split('aria-hidden="true">')[1]
    .replaceAll('<span class="invisible">0</span>', "")
    .replace(/<[^>]+>/g, "")
  expect(visuals).toBe(label)
  return label
}

describe("NumberRoll formatting", () => {
  it("keeps rounded integer defaults and grouping", () => {
    expect(render({ value: 999.5 })).toBe("1,000")
    expect(render({ value: -1.5 })).toBe("-1")
    expect(render({ value: -0.25 })).toBe("0")
    expect(render({ value: Infinity })).toBe("0")
    expect(render({ value: Number.MAX_VALUE })).toBe("9,007,199,254,740,991")
  })

  it("matches visible punctuation and accessible precision", () => {
    expect(render({ value: -1000.37, fractionDigits: 2 })).toBe("-1,000.37")
    expect(render({ value: 998, fractionDigits: 2 })).toBe("998.00")
    expect(render({ value: -0.002, fractionDigits: 2 })).toBe("0.00")
    expect(render({ value: 1.25, fractionDigits: 100 })).toBe("1.250000")
    expect(render({ value: 10.5, fractionDigits: NaN })).toBe("11")
  })
})
