"use client"

import { useEffect, useRef, useState } from "react"
import {
  Bold,
  Code2,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
} from "lucide-react"

import { Button } from "@/components/ui/button"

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
function editorNodes(document: Document, blocks: RichTextDocument) {
  const fill = (target: HTMLElement, inline: Inline[]) => {
    if (!inline.length) {
      target.append(document.createElement("br"))
      return
    }
    for (const item of inline) {
      let node: Node = document.createTextNode(item.text)
      if (item.italic) {
        const em = document.createElement("em")
        em.append(node)
        node = em
      }
      if (item.bold) {
        const strong = document.createElement("strong")
        strong.append(node)
        node = strong
      }
      target.append(node)
    }
  }
  return blocks.map((block) => {
    if (block.type !== "list") {
      const p = document.createElement(
        block.type === "heading"
          ? "h2"
          : block.type === "quote"
            ? "blockquote"
            : "p"
      )
      fill(p, block.content)
      return p
    }
    const list = document.createElement(block.ordered ? "ol" : "ul")
    for (const item of block.items) {
      const li = document.createElement("li")
      fill(li, item)
      list.append(li)
    }
    return list
  })
}
function readDocument(editor: HTMLElement): RichTextDocument {
  function inlines(node: Node, marks: Omit<Inline, "text"> = {}): Inline[] {
    if (node.nodeType === Node.TEXT_NODE)
      return node.textContent ? [{ text: node.textContent, ...marks }] : []
    if (
      !(node instanceof HTMLElement) ||
      ["SCRIPT", "STYLE", "TEMPLATE"].includes(node.tagName)
    )
      return []
    if (node.tagName === "BR") return []
    const bold = node.tagName === "STRONG" || node.tagName === "B" || marks.bold
    const italic = node.tagName === "EM" || node.tagName === "I" || marks.italic
    return Array.from(node.childNodes).flatMap((child) =>
      inlines(child, { bold, italic })
    )
  }
  const blocks: RichTextBlock[] = []
  let inline: Inline[] = []
  function flush() {
    if (inline.length) {
      blocks.push({ type: "paragraph", content: inline })
      inline = []
    }
  }
  for (const node of Array.from(editor.childNodes)) {
    if (node instanceof HTMLElement && ["UL", "OL"].includes(node.tagName)) {
      flush()
      const items = Array.from(node.children)
        .filter((child) => child.tagName === "LI")
        .map((child) => inlines(child))
      if (items.length)
        blocks.push({ type: "list", ordered: node.tagName === "OL", items })
    } else if (
      node instanceof HTMLElement &&
      ["P", "DIV", "BR", "H1", "H2", "H3", "BLOCKQUOTE"].includes(node.tagName)
    ) {
      flush()
      blocks.push({
        type:
          node.tagName === "BLOCKQUOTE"
            ? "quote"
            : ["H1", "H2", "H3"].includes(node.tagName)
              ? "heading"
              : "paragraph",
        content: inlines(node),
      })
    } else inline.push(...inlines(node))
  }
  flush()
  return blocks
}
function markdown(blocks: RichTextDocument) {
  const inline = (items: Inline[]) =>
    items
      .map(({ text, bold, italic }) => {
        let result = text.replace(/[\\*_]/g, "\\$&")
        if (italic) result = "_" + result + "_"
        if (bold) result = "**" + result + "**"
        return result
      })
      .join("")
  return blocks
    .map((block) =>
      block.type !== "list"
        ? (block.type === "heading"
            ? "## "
            : block.type === "quote"
              ? "> "
              : "") + inline(block.content)
        : block.items
            .map(
              (item, i) => (block.ordered ? i + 1 + ". " : "- ") + inline(item)
            )
            .join("\n")
    )
    .join("\n")
}

const emptyMarks = {
  bold: false,
  italic: false,
  insertUnorderedList: false,
  insertOrderedList: false,
  h2: false,
  blockquote: false,
}
export function RichTextEditor({
  value,
  onValueChange,
  onDocumentChange,
  name,
  label = "본문",
  readOnly = false,
  placeholder = "내용을 입력하세요.",
}: {
  value: string
  onValueChange: (value: string) => void
  onDocumentChange?: (value: RichTextDocument) => void
  name?: string
  label?: string
  readOnly?: boolean
  placeholder?: string
}) {
  const editor = useRef<HTMLDivElement>(null)
  const last = useRef<string>(null)
  const saved = useRef<Range>(null)
  const composing = useRef(false)
  const [source, setSource] = useState(false)
  const [marks, setMarks] = useState(emptyMarks)
  useEffect(() => {
    const area = editor.current
    if (!area || last.current === value || composing.current) return
    saved.current = null
    setMarks(emptyMarks)
    area.replaceChildren(
      ...editorNodes(area.ownerDocument, parseRichText(value))
    )
    last.current = value
  }, [value])
  function remember() {
    const selection = window.getSelection()
    if (
      editor.current &&
      selection?.rangeCount &&
      editor.current.contains(selection.anchorNode) &&
      editor.current.contains(selection.focusNode)
    ) {
      saved.current = selection.getRangeAt(0).cloneRange()
      setMarks({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        insertOrderedList: document.queryCommandState("insertOrderedList"),
        h2: document.queryCommandValue("formatBlock") === "h2",
        blockquote: document.queryCommandValue("formatBlock") === "blockquote",
      })
    }
  }
  function publish() {
    if (composing.current || !editor.current) return
    const document = readDocument(editor.current)
    const next = markdown(document)
    if (last.current !== next) {
      last.current = next
      onValueChange(next)
      onDocumentChange?.(document)
    }
  }
  function command(name: string, text?: string) {
    if (!editor.current || readOnly || composing.current) return
    const selection = window.getSelection(),
      range = saved.current
    editor.current.focus()
    if (
      range &&
      selection &&
      editor.current.contains(range.commonAncestorContainer)
    ) {
      selection.removeAllRanges()
      selection.addRange(range)
    }
    // Native editing commands keep text operations and toolbar actions in
    // the browser's undo stack. Never insert clipboard HTML.
    document.execCommand("styleWithCSS", false, "false")
    if (name === "h2" || name === "blockquote")
      document.execCommand("formatBlock", false, marks[name] ? "p" : name)
    else document.execCommand(name, false, text)
    remember()
    publish()
  }
  const controls = [
    ["실행 취소", "undo", Undo2],
    ["다시 실행", "redo", Redo2],
    ["굵게", "bold", Bold],
    ["기울임", "italic", Italic],
    ["제목", "h2", Heading2],
    ["인용", "blockquote", Quote],
    ["목록", "insertUnorderedList", List],
    ["번호 목록", "insertOrderedList", ListOrdered],
  ] as const
  return (
    <div className="@container/editor grid w-full max-w-md min-w-0 gap-1.5 rounded-2xl border bg-[var(--ui-field,var(--card))] p-2.5">
      <div
        role="group"
        aria-label="서식"
        className="flex min-w-0 flex-wrap items-center gap-0.5 border-b pb-1.5 pointer-coarse:grid pointer-coarse:grid-cols-5 @min-[24rem]/editor:pointer-coarse:flex"
      >
        {controls.map(([label, name, Icon]) => {
          const pressed =
            name === "undo" || name === "redo" ? undefined : marks[name]
          return (
            <Button
              key={name}
              type="button"
              size="icon-xs"
              variant={pressed ? "secondary" : "ghost"}
              aria-label={label}
              aria-pressed={pressed}
              title={label}
              className="pointer-coarse:h-10 pointer-coarse:w-full @min-[24rem]/editor:pointer-coarse:w-9"
              disabled={source || readOnly}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => command(name)}
            >
              <Icon />
            </Button>
          )
        })}
        <Button
          type="button"
          size="xs"
          variant={source ? "secondary" : "ghost"}
          aria-pressed={source}
          className="ms-auto pointer-coarse:col-span-2 pointer-coarse:h-10 pointer-coarse:w-full @min-[24rem]/editor:pointer-coarse:w-auto"
          aria-label="Markdown"
          onClick={() => setSource(!source)}
        >
          <Code2 />
          <span className="hidden @min-[22rem]/editor:inline">Markdown</span>
        </Button>
      </div>
      {name && <input type="hidden" name={name} value={value} />}
      <div hidden={source} className="relative">
        {!value.trim() && (
          <span className="pointer-events-none absolute inset-s-2.5 top-2 text-sm text-muted-foreground">
            {placeholder}
          </span>
        )}
        <div
          ref={editor}
          contentEditable={!readOnly}
          suppressContentEditableWarning
          role="textbox"
          aria-label={label}
          aria-multiline
          aria-readonly={readOnly || undefined}
          className="relative max-h-48 min-h-24 overflow-auto rounded-lg px-2.5 py-1.5 text-sm/6 break-words outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))] [&_blockquote]:border-s-2 [&_blockquote]:ps-3 [&_blockquote]:text-muted-foreground [&_h2]:text-base [&_h2]:font-semibold [&_li]:ps-0.5 [&_ol]:list-decimal [&_ol]:ps-5 [&_ul]:list-disc [&_ul]:ps-5"
          onInput={publish}
          onSelect={remember}
          onMouseUp={remember}
          onKeyUp={remember}
          onBlur={remember}
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={() => {
            composing.current = false
            publish()
          }}
          onPaste={(e) => {
            e.preventDefault()
            remember()
            command("insertText", e.clipboardData.getData("text/plain"))
          }}
          onDrop={(e) => e.preventDefault()}
        />
      </div>
      {source && (
        <pre
          tabIndex={0}
          aria-label="Markdown 소스"
          className="max-h-48 min-h-24 overflow-auto px-2.5 py-1.5 text-xs/6 break-words whitespace-pre-wrap"
        >
          {value}
        </pre>
      )}
      <div className="flex justify-between gap-2 border-t px-2 pt-1.5 text-[11px] text-muted-foreground">
        <span>{source ? "Markdown" : "서식 편집"}</span>
        <span>
          {
            [
              ...parseRichText(value)
                .flatMap((block) =>
                  block.type === "list" ? block.items.flat() : block.content
                )
                .map((i) => i.text)
                .join(""),
            ].length
          }
          자
        </span>
      </div>
    </div>
  )
}
