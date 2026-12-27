"use client"

import { useId, useState } from "react"

import { Textarea } from "@/components/ui/textarea"

const segments = new Intl.Segmenter("ko", { granularity: "grapheme" })
function limit(text: string, max: number) {
  let count = 0
  for (const { index } of segments.segment(text)) {
    if (count === max) return { text: text.slice(0, index), count }
    count++
  }
  return { text, count }
}

export default function Example({
  rows = 2,
  maxLength = 120,
  disabled = false,
}: { rows?: 2 | 3 | 4; maxLength?: 120 | 60 | 240; disabled?: boolean } = {}) {
  const [value, setValue] = useState("")
  const [composing, setComposing] = useState(false)
  const id = useId()
  const content = limit(value, maxLength)
  function commit(field: HTMLTextAreaElement) {
    const { value, selectionEnd } = field
    if (limit(value, maxLength).text === value) {
      setValue(value)
      return
    }
    // Only trim the insertion. A paste at the caret must not erase later text.
    const suffix = limit(value.slice(selectionEnd), maxLength)
    const prefix = limit(
      value.slice(0, selectionEnd),
      maxLength - suffix.count
    ).text
    const next = prefix + suffix.text
    field.value = next
    field.setSelectionRange(prefix.length, prefix.length)
    setValue(next)
  }
  return (
    <label className="grid w-full max-w-64 gap-2 text-sm">
      짧은 소개
      <Textarea
        value={composing ? value : content.text}
        disabled={disabled}
        aria-label="짧은 소개"
        aria-describedby={id}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={(event) => {
          setComposing(false)
          commit(event.currentTarget)
        }}
        onChange={(event) => {
          if ((event.nativeEvent as InputEvent).isComposing)
            setValue(event.currentTarget.value)
          else commit(event.currentTarget)
        }}
        placeholder="팀원에게 전할 메모를 남겨 보세요."
        rows={rows}
        className="max-h-36 resize-none overflow-y-auto overscroll-contain"
        style={{ minHeight: rows * 1.5 + 1.5 + "rem" }}
      />
      <span
        id={id}
        className="text-right text-xs text-muted-foreground tabular-nums"
      >
        {content.count}/{maxLength}
        <span className="sr-only">자</span>
      </span>
    </label>
  )
}
