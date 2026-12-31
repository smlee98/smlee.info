"use client"

import { useState, type ReactNode } from "react"

import { Button } from "../controls/button"
import { ColorPicker } from "../controls/color-picker"
import { DropZone } from "../controls/drop-zone"
import { RichTextEditor } from "../controls/rich-text-editor"
import { Specimen } from "./specimen"

function Example({
  id,
  title,
  description,
  name,
  path,
  props,
  children,
}: {
  id: string
  title: string
  description: string
  name: string
  path: string
  props?: string
  children: ReactNode
}) {
  const source = `"use client"

import { ${name} } from "@/features/smlee-comparison/controls/${path}"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"

export function Example() {
  return (
    <PreviewSurface>
      <${name}${props ? " " + props : ""} />
    </PreviewSurface>
  )
}`
  return (
    <section>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
      <Specimen source={source}>{children}</Specimen>
    </section>
  )
}
export function DropZonePreview() {
  return <DropZone showCount={false} />
}
export function ColorPickerPreview() {
  const [value, setValue] = useState({ hex: "#0084FF", alpha: 100 })
  return <ColorPicker value={value} onChange={setValue} />
}
export function RichTextEditorPreview() {
  const [value, setValue] = useState("## 산책 기록\n**바람**이 불어요.")
  return <RichTextEditor value={value} onChange={setValue} />
}

export function DropZoneExamples() {
  const common = { name: "DropZone", path: "drop-zone" }
  return (
    <>
      <Example
        {...common}
        id="example"
        title="파일 선택"
        description="5MB 이하의 PDF 파일을 선택하거나 끌어 놓으세요. 제거 버튼을 누르고 삭제를 확인하면 목록에서만 지워져요."
      >
        <DropZone />
      </Example>
      <Example
        {...common}
        id="usage"
        title="여러 파일 추가"
        description="예시 파일 두 개에 한 개를 더 추가해 보세요. 전체 삭제를 누르면 목록에서 지울 파일 수를 확인할 수 있어요."
        props={
          'multiple accept={["pdf", "txt"]} initialFiles={[{ name: "전시 안내.pdf", size: 524288 }, { name: "작품 목록.txt", size: 4096 }]}'
        }
      >
        <DropZone
          multiple
          accept={["pdf", "txt"]}
          initialFiles={[
            { name: "전시 안내.pdf", size: 524288 },
            { name: "작품 목록.txt", size: 4096 },
          ]}
        />
      </Example>
      <Example
        {...common}
        id="navigation"
        title="허용 조건과 오류"
        description="형식이나 용량이 맞지 않는 파일은 이름 아래에 이유가 표시돼요. 전체 삭제를 누르면 오류가 있는 파일도 개수에 포함돼요."
        props={
          'multiple accept={["txt"]} maxBytes={1024 * 1024} initialFiles={[{ name: "소개.txt", size: 2048 }, { name: "사진.jpg", size: 524288 }, { name: "기록.txt", size: 2097152 }]}'
        }
      >
        <DropZone
          multiple
          accept={["txt"]}
          maxBytes={1024 * 1024}
          initialFiles={[
            { name: "소개.txt", size: 2048 },
            { name: "사진.jpg", size: 524288 },
            { name: "기록.txt", size: 2097152 },
          ]}
        />
      </Example>
    </>
  )
}

function ColorExample({
  id,
  title,
  description,
  mode,
}: {
  id: string
  title: string
  description: string
  mode: "color" | "code" | "opacity"
}) {
  const initial = { hex: "#0084FF", alpha: 100 }
  const [value, setValue] = useState(initial)
  const reset = mode === "color"
  const source = `"use client"

import { useState } from "react"
import { ColorPicker } from "@/features/smlee-comparison/controls/color-picker"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"
${reset ? 'import { Button } from "@/features/smlee-comparison/controls/button"\n' : ""}
export function Example() {
  const initial = { hex: "#0084FF", alpha: 100 }
  const [value, setValue] = useState(initial)
  return (
    <>
    <PreviewSurface>
      <ColorPicker mode="${mode}" value={value} onChange={setValue} />
    </PreviewSurface>${reset ? '\n    <Button type="button" size="md" variant="weak" color="dark" onClick={() => setValue(initial)}>초기화</Button>' : ""}
    </>
  )
}`
  return (
    <section>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
      <Specimen
        source={source}
        tools={
          reset ? (
            <Button
              type="button"
              size="md"
              variant="weak"
              color="dark"
              onClick={() => setValue(initial)}
            >
              초기화
            </Button>
          ) : undefined
        }
      >
        <ColorPicker mode={mode} value={value} onChange={setValue} />
      </Specimen>
    </section>
  )
}
export function ColorPickerExamples() {
  return (
    <>
      <ColorExample
        id="example"
        title="색상 선택"
        description="현재 색을 눌러 선택기를 열어요. 색상 막대에서 색을 고르고 넓은 면에서 채도와 밝기를 조절해요. 초기화를 누르면 처음 색으로 돌아가요."
        mode="color"
      />
      <ColorExample
        id="usage"
        title="색상 코드와 표본"
        description="자주 쓰는 색을 고르거나 # 뒤에 여섯 자리 코드를 입력해 보세요. 입력이 끝나면 색이 바로 바뀌어요."
        mode="code"
      />
      <ColorExample
        id="navigation"
        title="불투명도와 적용"
        description="색과 불투명도를 바꾼 뒤 적용을 누르면 새 색이 저장돼요. 취소를 누르면 이전 색으로 돌아가요."
        mode="opacity"
      />
    </>
  )
}

const walk = "## 산책 기록\n\n오늘은 바람이 불어요."
function MarkdownExample({
  id,
  title,
  description,
  initial,
  readOnly = false,
  initialPreview = false,
}: {
  id: string
  title: string
  description: string
  initial: string
  readOnly?: boolean
  initialPreview?: boolean
}) {
  const [value, setValue] = useState(initial)
  const source = `"use client"

${readOnly ? "" : 'import { useState } from "react"'}
import { RichTextEditor } from "@/features/smlee-comparison/controls/rich-text-editor"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"

export function Example() {
  ${readOnly ? "" : "const [value, setValue] = useState(" + JSON.stringify(value) + ")"}
  return (
    <PreviewSurface>
      <RichTextEditor ${readOnly ? "readOnly value={" + JSON.stringify(value) + "}" : "value={value} onChange={setValue}" + (initialPreview ? " initialPreview" : "")} />
    </PreviewSurface>
  )
}`
  return (
    <section>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
      <Specimen source={source}>
        <RichTextEditor
          value={value}
          onChange={setValue}
          initialPreview={initialPreview}
          readOnly={readOnly}
        />
      </Specimen>
    </section>
  )
}
export function RichTextEditorExamples() {
  return (
    <>
      <MarkdownExample
        id="example"
        title="마크다운 작성"
        description="‘바람’을 선택하고 굵게를 눌러 보세요. 눈 아이콘으로 결과를 확인해요."
        initial={walk}
      />
      <MarkdownExample
        id="usage"
        title="미리보기와 실행 취소"
        description="작성으로 돌아가 공연 날짜를 바꿔 보세요. 실행 취소를 누르면 이전 날짜로 돌아가요."
        initialPreview
        initial={
          "## 공연 일정\n\n> **5월 12일** 저녁 7시에 입장해요.\n\n- [x] 티켓 예매\n- [ ] 공연장 위치 확인"
        }
      />
      <MarkdownExample
        id="navigation"
        title="읽기 전용"
        description="서식이 적용된 문서를 읽고 필요한 문장을 복사할 수 있어요."
        readOnly
        initial={
          "## 공연 안내\n\n공연장 문은 시작 **30분 전**에 열려요.\n\n| 일정 | 시간 |\n| --- | --- |\n| 입장 | 오후 6시 30분 |\n| 공연 시작 | 오후 7시 |\n\n> 입구에서 예매 내역을 보여 주세요."
        }
      />
    </>
  )
}
