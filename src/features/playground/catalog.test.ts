import ts from "typescript"
import { describe, expect, it } from "vitest"

import { catalog, matches, quickFields, settings, wordsFor } from "./catalog"
import { primaryCode } from "./examples"
import { secondaryCode } from "./secondary-code"

describe("component gallery", () => {
  const entry = { title: "Copy Button", slug: "copy-button" }
  it("keeps gallery controls compact and linked to real settings", () => {
    for (const [slug, { quick }] of Object.entries(catalog)) {
      const fields = quickFields(slug)
      expect(fields.length).toBeGreaterThan(0)
      expect(fields.length).toBeLessThanOrEqual(2)
      if (quick)
        expect(fields.map((field) => field.key)).toEqual(Object.keys(quick))
    }
  })
  it("combines aliases, spacing and category filters", () => {
    for (const q of [
      "복사",
      "COPY",
      "copybutton",
      "Copy Button",
      "copy-button",
    ])
      expect(matches(entry, "피드백", q)).toBe(true)
    expect(matches(entry, "텍스트", "복사")).toBe(false)
    expect(matches(entry, "전체", "없는 이름")).toBe(false)
  })
  it("resets missing or invalid choices and bounds free-form values", () => {
    expect(settings("text-flip", { interval: "0", words: "  " })).toEqual(
      settings("text-flip")
    )
    expect(
      settings("thinking-indicator", { label: "a".repeat(60) }).label
    ).toHaveLength(40)
    expect(wordsFor("하나, , 둘,")).toEqual(["하나", "둘"])
    expect(wordsFor(",,,")).toHaveLength(1)
  })
  it("renders the selected settings as data, not executable user input", () => {
    const values = settings("text-flip", {
      interval: "3",
      words: '첫째, "</span>{danger()}',
    })
    const code = primaryCode("text-flip", values)
    expect(code).toContain("interval={3}")
    expect(code).toContain(JSON.stringify(wordsFor(values.words)))
  })
  it.each(Object.keys(catalog))(
    "generates valid TSX for default and modified %s settings",
    (slug) => {
      const fields = catalog[slug].fields
      const edited = Object.fromEntries(
        fields.map((f) => [
          f.key,
          f.options?.find(([v]) => v !== f.initial)?.[0] ??
            '한글 " </span> {x}',
        ])
      )
      const outputs = [{}, edited].map((input) => {
        const values = settings(slug, input)
        const code = primaryCode(slug, values) ?? secondaryCode(slug, values)
        expect(code).toContain("export default function Example")
        const result = ts.transpileModule(code, {
          fileName: "example.tsx",
          compilerOptions: { jsx: ts.JsxEmit.ReactJSX },
          reportDiagnostics: true,
        })
        expect(result.diagnostics).toEqual([])
        return code
      })
      expect(outputs[0]).not.toBe(outputs[1])
    }
  )
})
