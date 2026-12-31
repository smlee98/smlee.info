"use client"

import { useLayoutEffect, useRef, useState } from "react"
import {
  Bold,
  Code,
  CodeXml,
  Ellipsis,
  Eye,
  Heading2,
  Italic,
  List,
  ListChecks,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from "lucide-react"

import { Button } from "./button"
import { MarkdownText } from "./markdown-text"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import styles from "./rich-text-editor.module.css"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"

const tools = [
  { id: "p", label: "문단", icon: <Pilcrow size={19} aria-hidden /> },
  { id: "quote", label: "인용문", icon: <Quote size={19} aria-hidden /> },
  { id: "h2", label: "제목", icon: <Heading2 size={19} aria-hidden /> },
  {
    id: "insertUnorderedList",
    label: "글머리 목록",
    icon: <List size={19} aria-hidden />,
  },
  {
    id: "insertOrderedList",
    label: "번호 목록",
    icon: <ListOrdered size={19} aria-hidden />,
  },
  {
    id: "task",
    label: "할 일 목록",
    icon: <ListChecks size={19} aria-hidden />,
  },
  { id: "bold", label: "굵게", icon: <Bold size={20} aria-hidden /> },
  { id: "italic", label: "기울임", icon: <Italic size={20} aria-hidden /> },
  {
    id: "strike",
    label: "취소선",
    icon: <Strikethrough size={20} aria-hidden />,
  },
  { id: "code", label: "코드", icon: <Code size={20} aria-hidden /> },
]

type Snapshot = { value: string; start: number; end: number }
const markers: Record<string, string> = {
  bold: "**",
  italic: "*",
  strike: "~~",
  code: "`",
}
function format({ value, start, end }: Snapshot, id: string): Snapshot {
  const marker = markers[id]
  if (marker) {
    const selected = value.slice(start, end)
    const n = marker.length
    if (
      start >= n &&
      value.slice(start - n, start) === marker &&
      value.slice(end, end + n) === marker
    )
      return {
        value: value.slice(0, start - n) + selected + value.slice(end + n),
        start: start - n,
        end: end - n,
      }
    return {
      value:
        value.slice(0, start) + marker + selected + marker + value.slice(end),
      start: start + n,
      end: end + n,
    }
  }
  const first = start ? value.lastIndexOf("\n", start - 1) + 1 : 0
  const last = value.indexOf("\n", Math.max(start, end - 1))
  const stop = last < 0 ? value.length : last
  const lines = value.slice(first, stop).split("\n")
  const prefix = (i: number) =>
    (
      ({
        h2: "## ",
        quote: "> ",
        insertUnorderedList: "- ",
        insertOrderedList: i + 1 + ". ",
        task: "- [ ] ",
      }) as Record<string, string>
    )[id] ?? ""
  const strip = /^(?:#{1,6}|>|[-*+](?: \[[ xX]\])?|\d+\.)\s+/
  const clear = lines.every((line, i) => line.startsWith(prefix(i)))
  const next = lines
    .map((line, i) => (clear ? "" : prefix(i)) + line.replace(strip, ""))
    .join("\n")
  const offset = next.length - (stop - first)
  return {
    value: value.slice(0, first) + next + value.slice(stop),
    start: Math.max(
      first,
      start +
        (lines[0].replace(strip, "").length - lines[0].length) +
        (clear ? 0 : prefix(0).length)
    ),
    end: Math.max(first, end + offset),
  }
}
export function RichTextEditor({
  value,
  onChange,
  readOnly = false,
  initialPreview = false,
}: {
  value: string
  onChange?: (value: string) => void
  readOnly?: boolean
  initialPreview?: boolean
}) {
  const editor = useRef<HTMLTextAreaElement>(null)
  const [preview, setPreview] = useState(initialPreview)
  const [more, setMore] = useState(false)
  const [history, setHistory] = useState<Snapshot[]>([])
  const [future, setFuture] = useState<Snapshot[]>([])
  const block = useRef<string | null>(null)
  const pending = useRef<Snapshot | null>(null)
  const composing = useRef<Snapshot | null>(null)
  const selection = useRef<Snapshot>({ value, start: 0, end: 0 })
  const canUndo = history.length > 0,
    canRedo = future.length > 0
  function snapshot(): Snapshot {
    const field = editor.current!
    return { value, start: field.selectionStart, end: field.selectionEnd }
  }
  function restore() {
    editor.current?.focus()
    editor.current?.setSelectionRange(
      selection.current.start,
      selection.current.end
    )
  }
  useLayoutEffect(() => {
    if (pending.current && editor.current) {
      selection.current = pending.current
      pending.current = null
      restore()
    }
  }, [value, preview, history, future])
  function record(before: Snapshot) {
    setHistory((prev) => [...prev.slice(-99), before])
    setFuture([])
  }
  function apply(id: string) {
    if (!editor.current || !onChange) return
    const current = snapshot()
    let next: Snapshot
    if (id === "undo" || id === "redo") {
      const undo = id === "undo"
      const stack = undo ? history : future
      if (!stack.length) return
      next = stack[stack.length - 1]
      if (undo) {
        setHistory(stack.slice(0, -1))
        setFuture([...future, current])
      } else {
        setFuture(stack.slice(0, -1))
        setHistory([...history, current])
      }
    } else {
      next = format(current, id)
      record(current)
    }
    pending.current = next
    onChange(next.value)
  }
  return (
    <div className={styles.rich}>
      {!readOnly && (
        <div className={styles.bar}>
          {!preview && (
            <div
              role="toolbar"
              aria-label="글자 서식"
              className={styles.tools}
              onKeyDown={(event) => {
                if (
                  !event.currentTarget.contains(event.target as Node) ||
                  (event.target instanceof Element &&
                    event.target.closest("[data-slot=select-trigger]") &&
                    event.key !== "ArrowLeft")
                )
                  return
                if (event.key === "Escape") {
                  event.preventDefault()
                  restore()
                  return
                }
                if (
                  !["ArrowRight", "ArrowLeft", "Home", "End"].includes(
                    event.key
                  )
                )
                  return
                const buttons = Array.from(
                  event.currentTarget.querySelectorAll<HTMLButtonElement>(
                    "button:enabled"
                  )
                ).filter((button) => button.getClientRects().length)
                const i = buttons.indexOf(event.target as HTMLButtonElement)
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? buttons.length - 1
                      : (i +
                          (event.key === "ArrowLeft" ? -1 : 1) +
                          buttons.length) %
                        buttons.length
                event.preventDefault()
                buttons[next]?.focus()
              }}
            >
              <div className={styles.group} data-format="history">
                <Button
                  type="button"
                  aria-label="실행 취소"
                  title="실행 취소"
                  disabled={!canUndo}
                  onClick={() => apply("undo")}
                >
                  <Undo2 size={19} aria-hidden />
                </Button>
                <Button
                  type="button"
                  aria-label="다시 실행"
                  title="다시 실행"
                  disabled={!canRedo}
                  onClick={() => apply("redo")}
                >
                  <Redo2 size={19} aria-hidden />
                </Button>
              </div>
              {[tools.slice(6), tools.slice(3, 6)].map((group) => (
                <div
                  key={group[0].id}
                  className={styles.group}
                  data-format={group[0].id}
                >
                  {group.map(({ id, label, icon }) => (
                    <Button
                      data-command={id}
                      key={id}
                      type="button"
                      aria-label={label}
                      title={label}
                      onClick={() => apply(id)}
                    >
                      {icon}
                    </Button>
                  ))}
                </div>
              ))}
              <Select
                value=""
                onValueChange={(id) => {
                  block.current = id
                }}
              >
                <SelectTrigger aria-label="문단 형식" className={styles.block}>
                  <SelectValue placeholder="문단 형식" />
                </SelectTrigger>
                <SelectContent
                  style={{ minWidth: 144 }}
                  onCloseAutoFocus={(event) => {
                    if (block.current === null) return
                    event.preventDefault()
                    const id = block.current
                    block.current = null
                    apply(id)
                  }}
                >
                  {tools.slice(0, 3).map(({ id, label }) => (
                    <SelectItem key={id} value={id}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className={styles.more}>
                <Popover open={more} onOpenChange={setMore}>
                  <PopoverTrigger asChild>
                    <Button type="button" aria-label="서식 더보기">
                      <Ellipsis size={20} aria-hidden />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    aria-label="서식 더보기"
                    className={styles.menu}
                    onCloseAutoFocus={(event) => {
                      if (document.activeElement === editor.current)
                        event.preventDefault()
                    }}
                  >
                    <Button
                      type="button"
                      disabled={!canUndo}
                      onClick={() => {
                        setMore(false)
                        apply("undo")
                      }}
                    >
                      <Undo2 size={19} aria-hidden />
                      실행 취소
                    </Button>
                    <Button
                      type="button"
                      disabled={!canRedo}
                      onClick={() => {
                        setMore(false)
                        apply("redo")
                      }}
                    >
                      <Redo2 size={19} aria-hidden />
                      다시 실행
                    </Button>
                    {tools
                      .filter((tool) => tool.id !== "bold")
                      .map(({ id, label, icon }) => (
                        <Button
                          key={id}
                          type="button"
                          onClick={() => {
                            setMore(false)
                            apply(id)
                          }}
                        >
                          {icon}
                          {label}
                        </Button>
                      ))}
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}
          <div className={styles.modes}>
            {["작성", "미리보기"].map((label, i) => (
              <Button
                key={label}
                type="button"
                size="icon-sm"
                aria-label={label}
                title={label}
                aria-pressed={preview === Boolean(i)}
                onClick={() => {
                  if (editor.current) selection.current = snapshot()
                  if (!i && preview) pending.current = selection.current
                  setPreview(Boolean(i))
                }}
              >
                {i ? (
                  <Eye size={18} aria-hidden />
                ) : (
                  <CodeXml size={18} aria-hidden />
                )}
              </Button>
            ))}
          </div>
        </div>
      )}
      {preview || readOnly ? (
        <div data-slot="markdown-preview" className={styles.document}>
          <MarkdownText value={value} />
        </div>
      ) : (
        <textarea
          className={styles.document}
          aria-label="마크다운 편집"
          ref={editor}
          value={value}
          rows={4}
          onSelect={() => {
            selection.current = snapshot()
          }}
          onBeforeInput={() => {
            selection.current = snapshot()
          }}
          onCompositionStart={() => {
            composing.current = snapshot()
          }}
          onCompositionEnd={(event) => {
            if (
              composing.current &&
              composing.current.value !== event.currentTarget.value
            )
              record(composing.current)
            composing.current = null
          }}
          onChange={(event) => {
            if (!composing.current) record({ ...selection.current, value })
            onChange?.(event.target.value)
          }}
          onKeyDown={(event) => {
            if (
              event.nativeEvent.isComposing ||
              composing.current ||
              event.nativeEvent.keyCode === 229
            )
              return
            if (!(event.ctrlKey || event.metaKey) || event.altKey) return
            const key = event.key.toLowerCase()
            if (key === "z" || key === "y" || key === "b" || key === "i") {
              event.preventDefault()
              apply(
                key === "b"
                  ? "bold"
                  : key === "i"
                    ? "italic"
                    : key === "y" || event.shiftKey
                      ? "redo"
                      : "undo"
              )
            }
          }}
        />
      )}
    </div>
  )
}
