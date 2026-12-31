"use client"

import { useRef, useState } from "react"
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Redo2,
  Underline,
  Undo2,
} from "lucide-react"

import { Button } from "../controls"
import { Resizable } from "../controls/resizable"
import { ActionBar, Toolbar } from "../controls/toolbar"
import { Specimen } from "./specimen"
import styles from "./tool-examples.module.css"

const root = "@/features/smlee-comparison"
function code(name: string, imports: string, body: string) {
  return `"use client"

import { ${body.includes("useRef<") ? "useRef, " : ""}useState } from "react"
import { PreviewSurface } from "${root}/components/specimen"
import styles from "${root}/components/tool-examples.module.css"
${imports}

export function ${name}() {
${body}
}`
}
const textTools = [
  { id: "bold", label: "굵게", icon: <Bold aria-hidden /> },
  { id: "italic", label: "기울임", icon: <Italic aria-hidden /> },
  { id: "underline", label: "밑줄", icon: <Underline aria-hidden /> },
]
const lines = [
  "저녁 바람이 불어요.",
  "창문을 조금 열어요.",
  "커튼이 가볍게 흔들려요.",
]
function Formatting() {
  const [selected, setSelected] = useState<number[]>([0, 1])
  const [formats, setFormats] = useState<string[][]>([["bold"], [], []])
  const editor = useRef<HTMLButtonElement>(null)
  const items = textTools.map((tool) => {
    const count = selected.filter((index) =>
      formats[index].includes(tool.id)
    ).length
    const active =
      count === 0
        ? false
        : count === selected.length
          ? true
          : ("mixed" as const)
    return { ...tool, active }
  })
  function apply(id: string) {
    const remove = selected.every((index) => formats[index].includes(id))
    setFormats(
      formats.map((row, index) =>
        !selected.includes(index)
          ? row
          : remove
            ? row.filter((value) => value !== id)
            : row.includes(id)
              ? row
              : [...row, id]
      )
    )
  }
  const content = (
    <div className={styles.editor}>
      <Toolbar
        label="글자 서식"
        items={items}
        disabled={!selected.length}
        onAction={apply}
        onEscape={() => editor.current?.focus()}
      />
      <div className={styles.lines}>
        {lines.map((text, index) => (
          <Button
            key={text}
            type="button"
            ref={index === (selected[0] ?? 0) ? editor : undefined}
            aria-pressed={selected.includes(index)}
            onClick={() =>
              setSelected(
                selected.includes(index)
                  ? selected.filter((value) => value !== index)
                  : [...selected, index]
              )
            }
          >
            <span
              data-bold={formats[index].includes("bold")}
              data-italic={formats[index].includes("italic")}
              data-underline={formats[index].includes("underline")}
            >
              {text}
            </span>
          </Button>
        ))}
      </div>
    </div>
  )
  const source = code(
    "TextFormat",
    `import { Bold, Italic, Underline } from "lucide-react"
import { Button } from "${root}/controls"
import { Toolbar } from "${root}/controls/toolbar"`,
    `  const lines = ${JSON.stringify(lines)}
  const [selected, setSelected] = useState<number[]>(${JSON.stringify(selected)})
  const [formats, setFormats] = useState<string[][]>(${JSON.stringify(formats)})
  const editor = useRef<HTMLButtonElement>(null)
  const tools = [
    { id: "bold", label: "굵게", icon: <Bold aria-hidden /> },
    { id: "italic", label: "기울임", icon: <Italic aria-hidden /> },
    { id: "underline", label: "밑줄", icon: <Underline aria-hidden /> }
  ]
  const items = tools.map(tool => {
    const count = selected.filter(index => formats[index].includes(tool.id)).length
    const active = count === 0 ? false : count === selected.length ? true : "mixed" as const
    return { ...tool, active }
  })
  function apply(id: string) {
    const remove = selected.every(index => formats[index].includes(id))
    setFormats(formats.map((row, index) => !selected.includes(index) ? row
      : remove ? row.filter(value => value !== id) : row.includes(id) ? row : [...row, id]))
  }
  return <PreviewSurface>
    <div className={styles.editor}>
      <Toolbar label="글자 서식" items={items} disabled={!selected.length}
        onAction={apply} onEscape={() => editor.current?.focus()} />
      <div className={styles.lines}>
        {lines.map((text, index) =>
          <Button key={text} type="button" ref={index === (selected[0] ?? 0) ? editor : undefined}
            aria-pressed={selected.includes(index)}
            onClick={() => setSelected(selected.includes(index)
              ? selected.filter(value => value !== index) : [...selected, index])}>
            <span data-bold={formats[index].includes("bold")}
              data-italic={formats[index].includes("italic")}
              data-underline={formats[index].includes("underline")}>{text}</span>
          </Button>)}
      </div>
    </div>
  </PreviewSurface>`
  )
  return <Specimen source={source}>{content}</Specimen>
}

const aligns = [
  { id: "left", label: "왼쪽 정렬", icon: <AlignLeft aria-hidden /> },
  { id: "center", label: "가운데 정렬", icon: <AlignCenter aria-hidden /> },
  { id: "right", label: "오른쪽 정렬", icon: <AlignRight aria-hidden /> },
]
function Alignment() {
  const [value, setValue] = useState("left")
  const editor = useRef<HTMLParagraphElement>(null)
  const source = code(
    "ParagraphAlignment",
    `import { AlignCenter, AlignLeft, AlignRight } from "lucide-react"
import { Toolbar } from "${root}/controls/toolbar"`,
    `  const [value, setValue] = useState("${value}")
  const editor = useRef<HTMLParagraphElement>(null)
  const items = [
    { id: "left", label: "왼쪽 정렬", icon: <AlignLeft aria-hidden /> },
    { id: "center", label: "가운데 정렬", icon: <AlignCenter aria-hidden /> },
    { id: "right", label: "오른쪽 정렬", icon: <AlignRight aria-hidden /> }
  ]
  return <PreviewSurface>
    <div className={styles.editor}>
      <Toolbar single label="문단 정렬" items={items.map(item => ({ ...item, active: item.id === value }))}
        onAction={setValue} onEscape={() => editor.current?.focus()} />
      <p ref={editor} tabIndex={0} className={styles.paragraph} data-align={value}>
        바람이 잠잠해지고<br />창가에 달빛이 내려앉아요.
      </p>
    </div>
  </PreviewSurface>`
  )
  return (
    <Specimen source={source}>
      <div className={styles.editor}>
        <Toolbar
          single
          label="문단 정렬"
          items={aligns.map((item) => ({ ...item, active: item.id === value }))}
          onAction={setValue}
          onEscape={() => editor.current?.focus()}
        />
        <p
          ref={editor}
          tabIndex={0}
          className={styles.paragraph}
          data-align={value}
        >
          바람이 잠잠해지고
          <br />
          창가에 달빛이 내려앉아요.
        </p>
      </div>
    </Specimen>
  )
}

const versions = [
  "오후 2시에 만나요.",
  "오후 3시에 만나요.",
  "오후 3시에 로비에서 만나요.",
]
function History() {
  const [index, setIndex] = useState(1)
  const editor = useRef<HTMLParagraphElement>(null)
  const items = [
    {
      id: "undo",
      label: "실행 취소",
      icon: <Undo2 size={20} aria-hidden />,
      disabled: index === 0,
    },
    {
      id: "redo",
      label: "다시 실행",
      icon: <Redo2 size={20} aria-hidden />,
      disabled: index === versions.length - 1,
    },
  ]
  function change(id: string) {
    setIndex(index + (id === "undo" ? -1 : 1))
  }
  const source = code(
    "EditHistory",
    `import { Undo2, Redo2 } from "lucide-react"
import { ActionBar } from "${root}/controls/toolbar"`,
    `  const versions = ${JSON.stringify(versions)}
  const [index, setIndex] = useState(${index})
  const editor = useRef<HTMLParagraphElement>(null)
  const items = [
    { id: "undo", label: "실행 취소", icon: <Undo2 size={20} aria-hidden />, disabled: index === 0 },
    { id: "redo", label: "다시 실행", icon: <Redo2 size={20} aria-hidden />, disabled: index === versions.length - 1 },
  ]
  return <PreviewSurface>
    <div className={styles.editor}>
      <ActionBar label="편집 기록" items={items}
        onAction={id => setIndex(index + (id === "undo" ? -1 : 1))}
        onEscape={() => editor.current?.focus()} />
      <p ref={editor} tabIndex={0} role="status" className={styles.paragraph}>{versions[index]}</p>
    </div>
  </PreviewSurface>`
  )
  return (
    <Specimen source={source}>
      <div className={styles.editor}>
        <ActionBar
          label="편집 기록"
          items={items}
          onAction={change}
          onEscape={() => editor.current?.focus()}
        />
        <p ref={editor} tabIndex={0} role="status" className={styles.paragraph}>
          {versions[index]}
        </p>
      </div>
    </Specimen>
  )
}

export function ToolbarPreview() {
  return (
    <Toolbar
      label="글자 서식"
      items={textTools.map((tool) => ({ ...tool, active: tool.id === "bold" }))}
      onAction={() => {}}
      onEscape={() => {}}
    />
  )
}
export function ToolbarExamples() {
  return (
    <>
      <section>
        <h2 id="example">글자 서식</h2>
        <p>
          문장을 눌러 범위를 정하고 굵게, 기울임, 밑줄을 적용해요. 아이콘 아래
          선은 일부 문장에만 서식이 적용된 상태예요.
        </p>
        <Formatting />
      </section>
      <section>
        <h2 id="usage">문단 정렬</h2>
        <p>왼쪽, 가운데, 오른쪽 중 한 가지를 골라 문단을 정렬해요.</p>
        <Alignment />
      </section>
      <section>
        <h2 id="navigation">실행 취소와 다시 실행</h2>
        <p>
          화살표를 눌러 문장이 바뀌는 과정을 살펴보세요. 처음과 마지막
          기록에서는 더 이동할 수 없는 쪽의 버튼이 꺼져요.
        </p>
        <History />
      </section>
    </>
  )
}
function Split({
  mode = "aside",
  compact = false,
}: {
  mode?: "aside" | "stack" | "reset"
  compact?: boolean
}) {
  const [ratio, setRatio] = useState(mode === "reset" ? 0.6 : 0.5)
  const [song, setSong] = useState("바람의 노래")
  const axis = mode === "stack" ? "y" : "x"
  const label = mode === "stack" ? "제목과 가사 크기" : "목록과 상세 크기"
  const list = (
    <div className={styles.songs}>
      {["바람의 노래", "숲의 밤"].map((name) => (
        <Button
          key={name}
          type="button"
          aria-pressed={name === song}
          onClick={() => setSong(name)}
        >
          {name}
        </Button>
      ))}
    </div>
  )
  const detail = (
    <div className={styles.song}>
      <strong>{song}</strong>
      <span>{song === "바람의 노래" ? "4분 18초" : "3분 24초"}</span>
    </div>
  )
  const first = mode === "stack" ? "봄의 노래" : list
  const second =
    mode === "stack" ? <span>창가에 햇살이 머물러요.</span> : detail
  if (compact)
    return (
      <Resizable
        compact
        ratio={ratio}
        onResize={setRatio}
        first="목록"
        second="상세"
        label={label}
      />
    )
  const body = code(
    "SplitPanels",
    `import { Resizable } from "${root}/controls/resizable"
${mode === "stack" ? "" : `import { Button } from "${root}/controls"`}`,
    `  const [ratio, setRatio] = useState(${ratio})
  ${
    mode === "stack"
      ? ""
      : `const [song, setSong] = useState("${song}")
  const first = <div className={styles.songs}>
    {["바람의 노래", "숲의 밤"].map(name =>
      <Button key={name} type="button" aria-pressed={name === song} onClick={() => setSong(name)}>{name}</Button>)}
  </div>
  const second = <div className={styles.song}>
    <strong>{song}</strong><span>{song === "바람의 노래" ? "4분 18초" : "3분 24초"}</span>
  </div>`
  }
  return <PreviewSurface>
    <div className={styles.split}>
      <Resizable label="${label}" axis="${axis}" ratio={ratio} onResize={setRatio}
        first={${mode === "stack" ? '"봄의 노래"' : "first"}} second={${mode === "stack" ? "<span>창가에 햇살이 머물러요.</span>" : "second"}} />
    </div>
  </PreviewSurface>`
  )
  return (
    <Specimen source={body}>
      <div className={styles.split}>
        <Resizable
          label={label}
          axis={axis}
          ratio={ratio}
          onResize={setRatio}
          first={first}
          second={second}
        />
      </div>
    </Specimen>
  )
}

export function ResizablePreview() {
  return <Split compact />
}
export function ResizableExamples() {
  return (
    <>
      <section>
        <h2 id="example">가로 분할</h2>
        <p>
          곡을 고르고 분할선을 옮겨 목록과 상세 영역의 너비를 조절해요. 좁은
          화면에서는 위아래로 나뉘어요.
        </p>
        <Split />
      </section>
      <section>
        <h2 id="usage">세로 분할</h2>
        <p>분할선을 위아래로 끌어 제목과 가사에 배정할 높이를 바꿔요.</p>
        <Split mode="stack" />
      </section>
      <section>
        <h2 id="navigation">기본 크기로 복원</h2>
        <p>
          분할선을 두 번 누르거나 초점을 둔 채 Enter를 누르면 두 영역이 같은
          크기로 돌아와요.
        </p>
        <Split mode="reset" />
      </section>
    </>
  )
}
