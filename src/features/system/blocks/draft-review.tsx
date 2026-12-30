"use client"

import { useId, useRef, useState } from "react"
import { Check, Minus, PenLine, Plus, Undo2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

const suggestion = {
  before: "주소를 다시 한번 확인해 주시기 바랍니다.",
  after: "받을 주소가 맞는지 확인해 주세요.",
}
export type SentenceChange = typeof suggestion
const suggestions = [
  suggestion,
  {
    before: "내일 오전부터 순서대로 배송을 시작해요.",
    after: "내일 오전부터 주문한 순서대로 보내드려요.",
  },
]
type Decision = {
  index: number
  applied: boolean
  change: SentenceChange
  prefix: string
}

// Never replace an ambiguous match or overwrite the rest of an edited document.
export function reviseSentence(
  text: string,
  { before, after }: SentenceChange
) {
  if (
    !before ||
    !text.includes(before) ||
    text.indexOf(before) !== text.lastIndexOf(before)
  )
    return null
  return text.replace(before, () => after)
}

export function restoreSentence(
  text: string,
  prefix: string,
  change: SentenceChange
) {
  // A later edit can remove the accepted sentence and add identical words elsewhere.
  if (!text.startsWith(prefix + change.after)) return null
  return reviseSentence(text, { before: change.after, after: change.before })
}

export function SentenceDiff({ change }: { change: SentenceChange }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/70 text-sm/6 wrap-anywhere break-keep">
      <div className="flex items-start gap-2 bg-muted/45 px-3 py-2.5 text-muted-foreground">
        <Minus className="mt-1 size-4 shrink-0" aria-hidden />
        <span className="sr-only">원문</span>
        <del className="decoration-muted-foreground/45">{change.before}</del>
      </div>
      <div className="flex items-start gap-2 bg-emerald-500/8 px-3 py-2.5 text-emerald-800 dark:text-emerald-300">
        <Plus className="mt-1 size-4 shrink-0" aria-hidden />
        <span className="sr-only">제안</span>
        <ins className="no-underline">{change.after}</ins>
      </div>
    </div>
  )
}

export default function Example({
  initialText = "내일 오전부터 순서대로 배송을 시작해요. 주소를 다시 한번 확인해 주시기 바랍니다.",
  change,
  changes = change ? [change] : suggestions,
  onChange,
}: {
  initialText?: string
  change?: SentenceChange
  changes?: readonly SentenceChange[]
  onChange?: (text: string) => void
} = {}) {
  const id = useId()
  const field = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState(initialText)
  const [history, setHistory] = useState<Decision[]>([])
  const decision = history.at(-1)
  const nextIndex = changes.findIndex(
    (candidate, index) =>
      !history.some((record) => record.index === index) &&
      reviseSentence(text, candidate) !== null
  )
  const current = changes[nextIndex]
  const restored = decision?.applied
    ? restoreSentence(text, decision.prefix, decision.change)
    : text
  function update(next: string) {
    setText(next)
    onChange?.(next)
  }
  function decide(applied: boolean) {
    if (!current) return
    const next = reviseSentence(text, current)
    if (next === null) return
    if (applied) update(next)
    setHistory([
      ...history,
      {
        index: nextIndex,
        applied,
        change: current,
        prefix: text.slice(0, text.indexOf(current.before)),
      },
    ])
    field.current?.focus({ preventScroll: true })
  }
  function undo() {
    if (!decision || restored === null) return
    if (decision.applied) update(restored)
    setHistory(history.slice(0, -1))
    field.current?.focus({ preventScroll: true })
  }
  return (
    <section
      data-block-preview="draft-review"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[40rem] min-w-0 py-4 text-sm [&_button]:min-h-11"
    >
      <header className="mb-4 flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <PenLine className="size-4" aria-hidden />
        </span>
        <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
          <label htmlFor={id + "-draft"}>배송 안내 초안</label>
        </h3>
        {changes.length > 1 && (
          <span className="ms-auto text-xs text-muted-foreground tabular-nums">
            남은 제안 {changes.length - history.length}개
          </span>
        )}
      </header>
      <Textarea
        id={id + "-draft"}
        ref={field}
        value={text}
        onChange={(e) => update(e.target.value)}
        className="min-h-24 resize-y rounded-xl text-[15px]/7 break-keep"
      />
      <div role="status" className="text-[13px] text-muted-foreground">
        {decision ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span>
              {decision.applied ? "제안을 반영했어요." : "원문을 유지했어요."}
            </span>
            {restored === null ? (
              <span>직접 고친 문장은 덮어쓰지 않아요.</span>
            ) : (
              <Button size="sm" type="button" variant="tertiary" onClick={undo}>
                <Undo2 aria-hidden />
                되돌리기
              </Button>
            )}
          </div>
        ) : (
          !current && <p className="mt-3">제안과 일치하는 원문이 없어요.</p>
        )}
      </div>
      {current && (
        <div className="mt-5">
          <h4 className="mb-2.5 font-semibold tracking-tight break-keep">
            더 쉽게 읽히는 표현으로 바꿔볼까요?
          </h4>
          <p className="text-[16px]/8 wrap-anywhere whitespace-pre-wrap">
            {text.slice(0, text.indexOf(current.before))}
            <span className="inline-grid rounded-md bg-muted px-1 align-baseline">
              <del className="text-muted-foreground">{current.before}</del>
              <ins className="text-primary no-underline">{current.after}</ins>
            </span>
            {text.slice(text.indexOf(current.before) + current.before.length)}
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => decide(false)}
            >
              거절
            </Button>
            <Button type="button" size="sm" onClick={() => decide(true)}>
              <Check aria-hidden />
              제안 적용
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
