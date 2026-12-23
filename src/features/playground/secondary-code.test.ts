import ts from "typescript"
import { describe, expect, it } from "vitest"

import { secondaryCode } from "./secondary-code"

const examples = [
  ["copy-button", { text: '테스트 "</div>{value}\\x' }, "테스트"],
  ["chevrons-up-down-icon", { duration: "0.45" }, "0.45"],
  ["haptic", { pattern: "double" }, "[35,65,35]"],
  ["middle-truncation", { width: "63", ellipsis: " · " }, 'width: "63%"'],
  ["github-contributions", { theme: "winter" }, "#3085db"],
] as const

describe("playground secondary code examples", () => {
  it.each(examples)("generates valid TSX for %s", (slug, values, match) => {
    const code = secondaryCode(slug, values)
    const transpiled = ts.transpileModule(code, {
      fileName: "example.tsx",
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX },
      reportDiagnostics: true,
    })
    expect(transpiled.diagnostics).toEqual([])
    expect(code).toContain(match)
    expect(code).toContain("export default function Example")
  })

  it("bounds width and falls back when a duration isn't numeric", () => {
    expect(secondaryCode("middle-truncation", { width: "200" })).toContain(
      'width: "100%"'
    )
    expect(
      secondaryCode("chevrons-up-down-icon", { duration: "NaN" })
    ).toContain("duration={reduce ? 0 : 0.3}")
  })
})
