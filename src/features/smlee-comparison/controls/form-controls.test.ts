import { createElement } from "react"
import { Plus } from "lucide-react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { catalog, componentIds } from "@/config/component-menu"

import { Button } from "./button"
import { DropZone } from "./drop-zone"
import { NumberField } from "./number-field"
import { RichTextEditor } from "./rich-text-editor"
import { TagGroup } from "./tag-group"

describe("아이콘 버튼", () => {
  it.each([
    ["tool", "icon-sm"],
    ["weak", "icon"],
    ["fill", "icon-lg"],
  ] as const)("%s 버튼의 %s 크기와 접근성 이름을 유지해요", (variant, size) => {
    const html = renderToStaticMarkup(
      createElement(
        Button,
        { variant, size, type: "button", "aria-label": "추가" },
        createElement(Plus, { "aria-hidden": true })
      )
    )
    const button = html.match(/<button[^>]*>/)?.[0]
    expect(button).toContain(`data-size="${size}"`)
    expect(button).toContain('aria-label="추가"')
    expect(html).toContain("<svg")
  })

  it("처리 중에도 이름을 유지하고 중복 실행을 막아요", () => {
    const html = renderToStaticMarkup(
      createElement(Button, {
        size: "icon",
        loading: true,
        "aria-label": "저장",
      })
    )
    expect(html).toContain('aria-label="저장"')
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('aria-disabled="true"')
  })
})

describe("폼과 편집", () => {
  it("작성 도구에서 문단 형식을 선택할 수 있어요", () => {
    const html = renderToStaticMarkup(
      createElement(RichTextEditor, { value: "본문", onChange: () => {} })
    )
    const trigger = html.match(/<button[^>]*aria-label="문단 형식"[^>]*>/)?.[0]
    expect(trigger).toContain('role="combobox"')
    expect(trigger).toContain('aria-expanded="false"')
  })

  it.each([
    [0.5, "kg", "2.0"],
    [1, "부", "2"],
  ] as const)(
    "증감 단위 %s에 맞춰 숫자와 접근성 안내를 표시해요",
    (step, unit, display) => {
      const html = renderToStaticMarkup(
        createElement(NumberField, {
          label: "수량",
          min: 0,
          max: 10,
          value: 2,
          step,
          unit,
          onChange: () => {},
        })
      )
      const input = html.match(/<input[^>]*role="spinbutton"[^>]*>/)?.[0]
      expect(input).toContain(` value="${display}"`)
      expect(input).toContain(`aria-valuetext="${display}${unit}"`)
    }
  )

  it("작성 화면에는 마크다운 기호를 그대로 보여줘요", () => {
    const html = renderToStaticMarkup(
      createElement(RichTextEditor, { value: "**강조**", onChange: () => {} })
    )
    expect(html).toMatch(/<textarea[^>]*>\*\*강조\*\*<\/textarea>/)
  })

  it("미리보기는 표, 목록, 인용문과 코드를 문서 구조에 맞게 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(RichTextEditor, {
        value: [
          "| 항목 |",
          "| --- |",
          "| 사과 |",
          "",
          "- 목록",
          "",
          "> 인용",
          "",
          "본문의 `값`",
          "",
          "```",
          "코드",
          "```",
        ].join("\n"),
        initialPreview: true,
        onChange: () => {},
      })
    )
    expect(html).toMatch(/<table\b/)
    expect(html).toMatch(/<th\b[^>]*>항목<\/th>/)
    expect(html).toMatch(/<td\b[^>]*>사과<\/td>/)
    expect(html).toMatch(/<ul\b[^>]*>\s*<li\b[^>]*>목록/)
    expect(html).toMatch(/<blockquote\b[^>]*>\s*<p\b[^>]*>인용/)
    expect(html).toMatch(/<code\b[^>]*>값<\/code>/)
    expect(html).toMatch(/<pre\b[^>]*>\s*<code\b[^>]*>코드/)
  })

  it("읽기 전용 문서에서 원시 HTML을 제외하고 이미지 대신 설명을 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(RichTextEditor, {
        value:
          '**강조**와 ~~취소~~\n\n<iframe src="/example"></iframe>\n\n![사진 설명](https://example.org/photo.jpg)',
        readOnly: true,
      })
    )
    expect(html).toMatch(/<strong\b[^>]*>강조<\/strong>/)
    expect(html).toMatch(/<del\b[^>]*>취소<\/del>/)
    expect(html).toContain("사진 설명")
    expect(html).not.toContain("https://example.org/photo.jpg")
    expect(html).not.toContain("<img")
    expect(html).not.toContain("<iframe")
    expect(html).not.toContain("<textarea")
  })

  it("태그에는 삭제와 추가 버튼이 있고 편집 전에는 입력칸이 없어요", () => {
    const html = renderToStaticMarkup(
      createElement(TagGroup, {
        label: "독서 태그",
        tags: ["소설"],
        onChange: () => {},
      })
    )
    expect(html).toContain('aria-label="소설 삭제"')
    expect(html).toContain('aria-label="태그 추가"')
    expect(html).not.toContain("<input")
  })

  it("파일 선택 개수는 상세에만 표시해요", () => {
    const detail = renderToStaticMarkup(createElement(DropZone))
    const preview = renderToStaticMarkup(
      createElement(DropZone, { showCount: false })
    )
    expect(detail).toContain("선택한 파일 0/1개")
    expect(preview).not.toContain("선택한 파일")
    expect(preview).toContain("파일 선택")
  })

  it("List Box 검색어는 List View에 연결돼요", () => {
    expect(componentIds).not.toContain("list-box")
    expect(catalog["list-view"].keywords).toContain("list-box")
  })
})
