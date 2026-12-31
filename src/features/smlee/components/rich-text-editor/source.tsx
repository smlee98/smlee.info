// Adapted from src/components/ui/rich-text-editor.tsx
"use client"

import { useRef, useState } from "react"
import { Bold, Italic, Undo2 } from "lucide-react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { RichTextEditorProps } from "./props"
import { Textarea } from "./textarea"

import "./style.css"

type Inline = { text: string; bold?: boolean; italic?: boolean }
export type RichTextBlock =
  | { type: "paragraph"; content: Inline[] }
  | { type: "heading" | "quote"; content: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
export type RichTextDocument = readonly RichTextBlock[]

const unescapeInline = (text: string) => text.replace(/\\([\\*_-])/g, "$1")
function line(text: string): Inline[] {
  const output: Inline[] = []
  // Limited round-trippable Markdown subset; unknown input stays text.
  const tokens =
    /\*\*_((?:\\.|[^_\\])+?)_\*\*|\*\*((?:\\.|[^*\\])+?)\*\*|_((?:\\.|[^_\\])+?)_|\\./g
  let start = 0
  for (const token of text.matchAll(tokens)) {
    if (token.index > start)
      output.push({ text: unescapeInline(text.slice(start, token.index)) })
    const [, both, bold, italic] = token
    if (both !== undefined)
      output.push({ text: unescapeInline(both), bold: true, italic: true })
    else if (bold !== undefined)
      output.push({ text: unescapeInline(bold), bold: true })
    else if (italic !== undefined)
      output.push({ text: unescapeInline(italic), italic: true })
    else output.push({ text: unescapeInline(token[0]) })
    start = token.index + token[0].length
  }
  if (start < text.length)
    output.push({ text: unescapeInline(text.slice(start)) })
  return output
}
export function parseRichText(markdown: string): RichTextBlock[] {
  return markdown.split("\n").reduce<RichTextBlock[]>((blocks, raw) => {
    const match = raw.match(/^(-|\d+\.) (.*)$/)
    const prev = blocks.at(-1)
    if (match) {
      const ordered = match[1] !== "-"
      if (prev?.type === "list" && prev.ordered === ordered)
        prev.items.push(line(match[2]))
      else blocks.push({ type: "list", ordered, items: [line(match[2])] })
    } else if (raw.startsWith("## ")) {
      blocks.push({ type: "heading", content: line(raw.slice(3)) })
    } else if (raw.startsWith("> ")) {
      blocks.push({ type: "quote", content: line(raw.slice(2)) })
    } else if (raw || !prev || prev.type === "paragraph") {
      blocks.push({ type: "paragraph", content: line(raw) })
    }
    return blocks
  }, [])
}

function render(tokens: Inline[]) {
  return tokens.map(({ text, bold, italic }, i) =>
    bold ? (
      <strong key={i}>{italic ? <em>{text}</em> : text}</strong>
    ) : italic ? (
      <em key={i}>{text}</em>
    ) : (
      text
    )
  )
}
export function FormattedText({ value }: { value: string }) {
  return parseRichText(value).map((block, i) => {
    if (block.type === "list") {
      const List = block.ordered ? "ol" : "ul"
      return (
        <List key={i}>
          {block.items.map((line, j) => (
            <li key={j}>{render(line)}</li>
          ))}
        </List>
      )
    }
    const Text =
      block.type === "heading"
        ? "h4"
        : block.type === "quote"
          ? "blockquote"
          : "p"
    return <Text key={i}>{render(block.content)}</Text>
  })
}

export function RichTextEditor({
  value,
  onChange,
  label,
  readOnly,
  onSave,
}: RichTextEditorProps) {
  const [source, setSource] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [history, setHistory] = useState<string[]>([])
  const input = useRef<HTMLTextAreaElement>(null)
  function change(next: string) {
    setHistory((old) => [...old.slice(-49), value])
    onChange(next)
    setMessage("")
  }
  function wrap(mark: string) {
    const node = input.current
    if (!node) return
    const { selectionStart: a, selectionEnd: b } = node
    const highlighted = value.slice(a, b),
      next = value.slice(0, a) + mark + highlighted + mark + value.slice(b)
    change(next)
    requestAnimationFrame(() => {
      node.focus()
      node.setSelectionRange(a + mark.length, b + mark.length)
    })
  }
  function undo() {
    if (!history.length) return
    onChange(history[history.length - 1])
    setHistory(history.slice(0, -1))
    setMessage("")
  }
  return (
    <div className="smlee-rich-text-editor">
      <strong>{label}</strong>
      {!readOnly && (
        <div className="smlee-rich-text-editor-tools">
          <ControlButton
            variant="plain"
            type="button"
            aria-label="굵게"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => wrap("**")}
          >
            <Bold size={18} />
          </ControlButton>
          <ControlButton
            variant="plain"
            type="button"
            aria-label="기울임"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => wrap("_")}
          >
            <Italic size={18} />
          </ControlButton>
          <ControlButton
            variant="plain"
            type="button"
            aria-label="실행 취소"
            disabled={!history.length}
            onClick={undo}
          >
            <Undo2 size={18} />
          </ControlButton>
          <ControlButton
            variant="plain"
            type="button"
            aria-pressed={source}
            onClick={() => setSource(!source)}
          >
            {source ? "읽기" : "원문"}
          </ControlButton>
        </div>
      )}
      <Textarea
        ref={input}
        aria-label={label}
        readOnly={readOnly}
        value={value}
        onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) {
            if (e.key === "b") {
              e.preventDefault()
              wrap("**")
            }
            if (e.key === "z") {
              e.preventDefault()
              undo()
            }
          }
        }}
      />
      {!source && (
        <div className="smlee-rich-text-editor-preview">
          <FormattedText value={value} />
        </div>
      )}
      {onSave && !readOnly && (
        <ControlButton
          variant="plain"
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try {
              await onSave(value)
              setMessage("초안을 저장했어요.")
            } catch {
              setMessage("저장하지 못했어요. 다시 눌러 주세요.")
            } finally {
              setBusy(false)
            }
          }}
        >
          {busy ? "저장 중" : "초안 저장"}
        </ControlButton>
      )}
      <output>{message}</output>
    </div>
  )
}
