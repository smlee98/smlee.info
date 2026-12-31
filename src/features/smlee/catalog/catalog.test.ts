import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import tokens from "@/features/smlee/foundations/tokens.json"

import { getSpec, related } from "./documents"
import {
  blocks,
  components,
  entries,
  getEntry,
  lookup,
  normalize,
  results,
  sampleUrl,
} from "./index"
import samples from "./samples.json"

describe("SMLEE 탐색", () => {
  it("한글 이름과 영문 슬러그를 같은 검색 입력에서 찾는다", () => {
    expect(normalize("버튼".normalize("NFD"))).toBe("버튼")
    expect(
      results(components, "버튼 button", "").map((row) => row.slug)
    ).toContain("button")
    expect(
      results(components, "copy BUTTON", "누르기와 선택").map((row) => row.slug)
    ).toEqual(["copy-button"])
    expect(results(components, "copy-button", "숫자와 데이터")).toEqual([])
    expect(results(components, "   ", "")).toEqual(components)
    expect(results(blocks, "예약 시간", "").map((row) => row.slug)).toContain(
      "block-booking"
    )
  })
  it("대표 항목과 연결 예제가 같은 분류에 속하고 서로 연결된다", () => {
    expect(lookup.size).toBe(entries.length)
    expect(new Set(entries.map((row) => row.path)).size).toBe(entries.length)
    for (const row of entries) {
      const parent = getEntry(row.owner)
      expect(row.group).toBe(parent.group)
      expect(row.path).toMatch(/^\/components(?:\/|[?]component=)/)
      if (row.kind === "sample") expect(parent.examples).toContain(row.slug)
      else expect(row.owner).toBe(row.slug)
      for (const slug of row.examples)
        expect(getEntry(slug).owner).toBe(row.slug)
      for (const slug of related(row.slug))
        expect(lookup.has(slug), slug).toBe(true)
    }
  })
  it("예전 주소와 별칭은 같은 조작으로 연결하고 미등록 값은 목록으로 보낸다", () => {
    expect(sampleUrl("unknown")).toBe("/components")
    for (const sample of samples) {
      const scenario = getEntry(sample.scenario)
      expect(scenario.kind).toBe("check")
      expect(lookup.has(sample.slug)).toBe(true)
      expect(sampleUrl(sample.id)).toBe(scenario.path + "#sample-" + sample.id)
      if (sample.alias)
        expect(sampleUrl(sample.alias)).toBe(sampleUrl(sample.id))
    }
  })
  it("각 컴포넌트와 블록의 속성, 조작 안내, 토큰 링크가 일치한다", () => {
    const names = new Set(tokens.map((t) => t.name))
    expect(names.size).toBe(tokens.length)
    for (const unit of [...components, ...blocks]) {
      const spec = getSpec(unit.slug)!
      expect(spec, unit.slug).toBeDefined()
      expect(spec.accessibility.length).toBeGreaterThan(0)
      expect(spec.interaction.length).toBeGreaterThan(0)
      const props = readFileSync(
        "src/features/smlee/" + unit.kind + "s/" + unit.slug + "/props.ts",
        "utf8"
      )
      for (const prop of spec.props)
        expect(props, unit.slug).toContain(prop.name)
      for (const token of spec.tokens)
        expect(names.has(token), unit.slug + " " + token).toBe(true)
    }
  })
})

const palette = new Map(tokens.map((t) => [t.name, t.value]))
function luminance(hex: string) {
  const channels = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}
function contrast(a: string, b: string) {
  const l = luminance(a),
    r = luminance(b)
  return (Math.max(l, r) + 0.05) / (Math.min(l, r) + 0.05)
}

describe.each(["light", "dark"])("%s 색상", (mode) => {
  function color(role: string) {
    const reference = palette.get(role)?.split("← ")[1]
    return palette.get(mode + "." + reference)!
  }
  it("기본 면 위의 본문, 보조 설명과 상태 문구가 대비 기준을 지킨다", () => {
    for (const surface of ["surface.base", "surface.canvas", "surface.quiet"]) {
      for (const role of [
        "text.primary",
        "text.secondary",
        "action.primary",
        "status.error",
        "status.warning",
        "status.success",
      ]) {
        expect(
          contrast(color(surface), color(role)),
          surface + " " + role
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
  it("주요 버튼은 누름과 호버 상태에서도 글자가 읽힌다", () => {
    for (const state of ["action.primary", "action.hover", "action.pressed"]) {
      expect(
        contrast(color(state), color("action.onPrimary")),
        state
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
})
